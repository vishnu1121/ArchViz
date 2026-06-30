/**
 * @archviz/analyzer — ingests a local repo, parses it with tree-sitter, and emits an
 * architecture graph conforming to `@archviz/core`.
 */

export { analyzeRepo } from './analyze';
export type { AnalyzeOptions } from './analyze';
export { adapters, adapterForFile, supportedExtensions } from './adapters';
export type { LanguageAdapter } from './adapters';
export { SYSTEM_ID } from './hierarchy';
