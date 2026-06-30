import type { Node } from 'web-tree-sitter';
import { extname, posixDirname, posixJoin, posixNormalize } from '../paths';
import type { ExtractedImport, ExtractedSymbol, LanguageAdapter, ResolveContext } from './types';
import { eachNamedDescendant, extractSymbolsBySpec, stripQuotes } from './walk';

const SYMBOL_SPECS = [
  { nodeType: 'class_declaration', kind: 'class', nameField: 'name', isContainer: true },
  { nodeType: 'abstract_class_declaration', kind: 'class', nameField: 'name', isContainer: true },
  { nodeType: 'function_declaration', kind: 'function', nameField: 'name', isContainer: false },
  {
    nodeType: 'generator_function_declaration',
    kind: 'function',
    nameField: 'name',
    isContainer: false,
  },
  { nodeType: 'method_definition', kind: 'function', nameField: 'name', isContainer: false },
] as const;

const RESOLVE_EXTENSIONS = ['.ts', '.tsx', '.js', '.jsx', '.mjs', '.cjs'];

/** JavaScript / TypeScript (incl. JSX/TSX). */
export const javascriptAdapter: LanguageAdapter = {
  id: 'javascript',
  extensions: ['.ts', '.tsx', '.js', '.jsx', '.mjs', '.cjs'],

  grammarForExtension(ext: string): string {
    if (ext === '.tsx') return 'tsx';
    if (ext === '.ts') return 'typescript';
    // .js/.jsx/.mjs/.cjs — the javascript grammar handles JSX.
    return 'javascript';
  },

  extractSymbols(root: Node): ExtractedSymbol[] {
    return extractSymbolsBySpec(root, [...SYMBOL_SPECS]);
  },

  extractImports(root: Node): ExtractedImport[] {
    const out: ExtractedImport[] = [];
    eachNamedDescendant(root, (node) => {
      // `import ... from 'x'` and `export ... from 'x'`
      if (node.type === 'import_statement' || node.type === 'export_statement') {
        const source = node.childForFieldName('source');
        if (source) out.push({ specifier: stripQuotes(source.text) });
      }
    });
    return out;
  },

  resolveImport(specifier: string, fromFile: string, ctx: ResolveContext): string | null {
    if (!specifier.startsWith('.')) return null; // bare specifier → external dependency
    const base = posixNormalize(posixJoin(posixDirname(fromFile), specifier));
    const candidates: string[] = [];
    if (extname(base) !== '') candidates.push(base);
    for (const ext of RESOLVE_EXTENSIONS) candidates.push(base + ext);
    for (const ext of RESOLVE_EXTENSIONS) candidates.push(posixJoin(base, `index${ext}`));
    for (const candidate of candidates) {
      if (ctx.fileSet.has(candidate)) return candidate;
    }
    return null;
  },
};
