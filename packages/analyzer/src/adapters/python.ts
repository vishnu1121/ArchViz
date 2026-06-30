import type { Node } from 'web-tree-sitter';
import { posixDirname, posixJoin } from '../paths';
import type { ExtractedImport, ExtractedSymbol, LanguageAdapter, ResolveContext } from './types';
import { eachNamedDescendant, extractSymbolsBySpec } from './walk';

const SYMBOL_SPECS = [
  { nodeType: 'class_definition', kind: 'class', nameField: 'name', isContainer: true },
  { nodeType: 'function_definition', kind: 'function', nameField: 'name', isContainer: false },
] as const;

export const pythonAdapter: LanguageAdapter = {
  id: 'python',
  extensions: ['.py', '.pyi'],

  grammarForExtension(): string {
    return 'python';
  },

  extractSymbols(root: Node): ExtractedSymbol[] {
    return extractSymbolsBySpec(root, [...SYMBOL_SPECS]);
  },

  extractImports(root: Node): ExtractedImport[] {
    const out: ExtractedImport[] = [];
    eachNamedDescendant(root, (node) => {
      if (node.type === 'import_from_statement') {
        // `from X import ...` — X is module_name (dotted_name or relative_import)
        const mod = node.childForFieldName('module_name');
        if (mod) out.push({ specifier: mod.text });
      } else if (node.type === 'import_statement') {
        // `import a.b, c as d`
        for (const child of node.namedChildren) {
          if (!child) continue;
          if (child.type === 'dotted_name') {
            out.push({ specifier: child.text });
          } else if (child.type === 'aliased_import') {
            const name = child.childForFieldName('name');
            if (name) out.push({ specifier: name.text });
          }
        }
      }
    });
    return out;
  },

  resolveImport(specifier: string, fromFile: string, ctx: ResolveContext): string | null {
    let basePath: string;
    if (specifier.startsWith('.')) {
      // Relative import: 1 dot = current package, each extra dot = one level up.
      let dots = 0;
      while (dots < specifier.length && specifier[dots] === '.') dots++;
      const rest = specifier.slice(dots).replace(/\./g, '/');
      let dir = posixDirname(fromFile);
      for (let level = 1; level < dots; level++) dir = posixDirname(dir);
      basePath = rest ? posixJoin(dir, rest) : dir;
    } else {
      // Absolute dotted import resolved from the repo root.
      basePath = specifier.replace(/\./g, '/');
    }
    const candidates = [`${basePath}.py`, posixJoin(basePath, '__init__.py')];
    for (const candidate of candidates) {
      if (ctx.fileSet.has(candidate)) return candidate;
    }
    return null;
  },
};
