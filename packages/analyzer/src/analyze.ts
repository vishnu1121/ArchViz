import { readFile } from 'node:fs/promises';
import { basename, resolve } from 'node:path';
import { type ArchEdge, type ArchGraph, type ArchNode, type EdgeKind, parseGraph } from '@archviz/core';
import type { Parser } from 'web-tree-sitter';
import { type ResolveContext, adapterForFile, supportedExtensions } from './adapters';
import { SYSTEM_ID, buildHierarchy, fileNodeIdFor } from './hierarchy';
import { collectSourceFiles, findPackageDirs } from './ingest';
import { extname } from './paths';
import { createParser } from './wasm';

export interface AnalyzeOptions {
  /** Path to the repository root to analyze. */
  root: string;
}

/** Analyze a local repository into an architecture graph (validated against @archviz/core). */
export async function analyzeRepo(options: AnalyzeOptions): Promise<ArchGraph> {
  const root = resolve(options.root);
  const repoName = basename(root) || 'repo';

  const [files, packageDirs] = await Promise.all([
    collectSourceFiles(root, supportedExtensions),
    findPackageDirs(root),
  ]);
  const fileSet = new Set(files);
  const ctx: ResolveContext = { fileSet };

  const hierarchy = buildHierarchy(repoName, files, packageDirs);
  const nodes: ArchNode[] = [...hierarchy.nodes];
  const edges: ArchEdge[] = [...hierarchy.edges];
  const edgeKeys = new Set(edges.map((e) => `${e.kind}:${e.source}->${e.target}`));

  const addEdge = (kind: EdgeKind, source: string, target: string): void => {
    const key = `${kind}:${source}->${target}`;
    if (edgeKeys.has(key)) return;
    edgeKeys.add(key);
    edges.push({ id: key, source, target, kind });
  };

  const parsers = new Map<string, Parser>();
  const importPairs: Array<[string, string]> = [];

  for (const file of files) {
    const adapter = adapterForFile(file);
    if (!adapter) continue;
    const grammar = adapter.grammarForExtension(extname(file));
    let parser = parsers.get(grammar);
    if (!parser) {
      parser = await createParser(grammar);
      parsers.set(grammar, parser);
    }

    let source: string;
    try {
      source = await readFile(resolve(root, file), 'utf8');
    } catch {
      continue;
    }
    const tree = parser.parse(source);
    if (!tree) continue;
    const rootNode = tree.rootNode;
    const fileId = fileNodeIdFor(file);

    try {
      for (const sym of adapter.extractSymbols(rootNode)) {
        const id = `sym:${file}#${sym.localId}`;
        const parentId = sym.containerId ? `sym:${file}#${sym.containerId}` : fileId;
        nodes.push({
          id,
          kind: sym.kind,
          name: sym.name,
          parentId,
          filePath: file,
          range: {
            startLine: sym.startLine,
            startColumn: sym.startColumn,
            endLine: sym.endLine,
            endColumn: sym.endColumn,
          },
        });
        addEdge('contains', parentId, id);
      }
    } catch {
      // best-effort: a grammar quirk shouldn't fail the whole analysis
    }

    try {
      for (const imp of adapter.extractImports(rootNode)) {
        const target = adapter.resolveImport(imp.specifier, file, ctx);
        if (target && target !== file && fileSet.has(target)) {
          const targetId = fileNodeIdFor(target);
          addEdge('imports', fileId, targetId);
          importPairs.push([fileId, targetId]);
        }
      }
    } catch {
      // best-effort import extraction
    }

    tree.delete();
  }

  for (const parser of parsers.values()) parser.delete();

  // Aggregate file-level imports into package/module-level `depends` edges.
  const topContainer = (fileId: string): string | undefined => {
    let pkg: string | undefined;
    let topLevel: string | undefined;
    let current = hierarchy.parentOf.get(fileId);
    while (current && current !== SYSTEM_ID) {
      if (!pkg && hierarchy.kindOf.get(current) === 'package') pkg = current;
      const parent = hierarchy.parentOf.get(current);
      if (parent === SYSTEM_ID) topLevel = current;
      current = parent;
    }
    return pkg ?? topLevel;
  };

  for (const [src, tgt] of importPairs) {
    const a = topContainer(src);
    const b = topContainer(tgt);
    if (a && b && a !== b) addEdge('depends', a, b);
  }

  const graph: ArchGraph = {
    schemaVersion: 1,
    nodes,
    edges,
    roots: [SYSTEM_ID],
    meta: {
      repoPath: root,
      generatedAt: new Date().toISOString(),
      analyzer: '@archviz/analyzer@0.0.0',
    },
  };

  // Validate against the shared contract before returning.
  return parseGraph(graph);
}
