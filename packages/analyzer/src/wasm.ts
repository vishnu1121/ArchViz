import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { Language, Parser } from 'web-tree-sitter';

/**
 * tree-sitter WASM plumbing: initialise the runtime once, load + cache grammar `.wasm`
 * files from the `tree-sitter-wasms` package, and hand back ready-to-use parsers.
 */

const require = createRequire(import.meta.url);

let initPromise: Promise<void> | null = null;
const languageCache = new Map<string, Promise<Language>>();

/** Directory of the installed web-tree-sitter package (contains `tree-sitter.wasm`). */
function runtimeDir(): string {
  return dirname(require.resolve('web-tree-sitter'));
}

/** Absolute path to a grammar wasm, e.g. `tree-sitter-typescript.wasm`. */
function grammarWasmPath(grammar: string): string {
  const pkgDir = dirname(require.resolve('tree-sitter-wasms/package.json'));
  return join(pkgDir, 'out', `tree-sitter-${grammar}.wasm`);
}

/** Initialise the tree-sitter runtime exactly once (idempotent). */
export function initParser(): Promise<void> {
  if (!initPromise) {
    const dir = runtimeDir();
    const init = Parser.init as (options?: {
      locateFile?: (file: string, scriptDirectory: string) => string;
    }) => Promise<void>;
    initPromise = init({ locateFile: (file) => join(dir, file) });
  }
  return initPromise;
}

/** Load (and cache) a grammar by its short name, e.g. `typescript`, `python`. */
export async function loadLanguage(grammar: string): Promise<Language> {
  await initParser();
  let cached = languageCache.get(grammar);
  if (!cached) {
    cached = Language.load(grammarWasmPath(grammar));
    languageCache.set(grammar, cached);
  }
  return cached;
}

/** Create a Parser configured for the given grammar. Caller should `delete()` when done. */
export async function createParser(grammar: string): Promise<Parser> {
  const language = await loadLanguage(grammar);
  const parser = new Parser();
  parser.setLanguage(language);
  return parser;
}
