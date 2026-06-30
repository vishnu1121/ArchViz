import type { ArchEdge, ArchNode } from '@archviz/core';
import { posixBasename, posixDirname } from './paths';

export const SYSTEM_ID = 'sys';

export function dirNodeId(dir: string): string {
  return dir === '' ? SYSTEM_ID : `dir:${dir}`;
}

export function fileNodeIdFor(path: string): string {
  return `file:${path}`;
}

export interface Hierarchy {
  nodes: ArchNode[];
  edges: ArchEdge[];
  /** node id -> parent node id (system root has no entry). */
  parentOf: Map<string, string>;
  /** node id -> kind, for ancestor classification. */
  kindOf: Map<string, ArchNode['kind']>;
}

/**
 * Build the structural skeleton: system root → directory (module/package) nodes → file
 * nodes, linked by `contains` edges and `parentId`.
 */
export function buildHierarchy(
  repoName: string,
  files: string[],
  packageDirs: ReadonlySet<string>,
): Hierarchy {
  const nodes: ArchNode[] = [];
  const edges: ArchEdge[] = [];
  const parentOf = new Map<string, string>();
  const kindOf = new Map<string, ArchNode['kind']>();
  const seen = new Set<string>();
  const containsKeys = new Set<string>();

  nodes.push({ id: SYSTEM_ID, kind: 'system', name: repoName });
  kindOf.set(SYSTEM_ID, 'system');
  seen.add(SYSTEM_ID);

  const addContains = (source: string, target: string): void => {
    const key = `${source}->${target}`;
    if (containsKeys.has(key)) return;
    containsKeys.add(key);
    edges.push({ id: `contains:${key}`, source, target, kind: 'contains' });
  };

  const ensureDir = (dir: string): string => {
    const id = dirNodeId(dir);
    if (seen.has(id)) return id;
    seen.add(id);
    const parentId = ensureDir(posixDirname(dir));
    const kind: ArchNode['kind'] = packageDirs.has(dir) ? 'package' : 'module';
    nodes.push({ id, kind, name: posixBasename(dir), parentId });
    kindOf.set(id, kind);
    parentOf.set(id, parentId);
    addContains(parentId, id);
    return id;
  };

  for (const file of files) {
    const parentId = ensureDir(posixDirname(file));
    const id = fileNodeIdFor(file);
    nodes.push({ id, kind: 'file', name: posixBasename(file), parentId, filePath: file });
    kindOf.set(id, 'file');
    parentOf.set(id, parentId);
    addContains(parentId, id);
  }

  return { nodes, edges, parentOf, kindOf };
}
