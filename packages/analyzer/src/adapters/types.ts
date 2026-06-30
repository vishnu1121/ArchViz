import type { Node } from 'web-tree-sitter';

/** A class/function declaration found in a source file. */
export interface ExtractedSymbol {
  name: string;
  kind: 'class' | 'function';
  /** Stable id within the file (path of names + line), unique per file. */
  localId: string;
  /** localId of the enclosing class, if nested. */
  containerId?: string;
  startLine: number;
  startColumn: number;
  endLine: number;
  endColumn: number;
}

/** A raw import specifier as written in source (e.g. "./foo", "react", "..pkg.mod"). */
export interface ExtractedImport {
  specifier: string;
}

/** Drives recursive symbol extraction: which node types are class/function decls. */
export interface SymbolSpec {
  nodeType: string;
  kind: 'class' | 'function';
  nameField: string;
  /** Whether children should nest under this node (true for classes). */
  isContainer: boolean;
}

export interface ResolveContext {
  /** All repo-relative posix file paths that exist (for import resolution). */
  fileSet: ReadonlySet<string>;
}

/** A pluggable per-language analyzer. Add a language by adding an adapter. */
export interface LanguageAdapter {
  id: string;
  extensions: string[];
  /** Map a file extension (e.g. ".tsx") to a tree-sitter grammar name. */
  grammarForExtension(ext: string): string;
  extractSymbols(root: Node): ExtractedSymbol[];
  extractImports(root: Node): ExtractedImport[];
  /** Resolve a specifier to a repo-relative file path, or null if external/unresolved. */
  resolveImport(specifier: string, fromFile: string, ctx: ResolveContext): string | null;
}
