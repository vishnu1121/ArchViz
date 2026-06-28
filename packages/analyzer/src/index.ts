/**
 * @archviz/analyzer — ingests a local repo, parses it with tree-sitter, and emits an
 * architecture graph that conforms to `@archviz/core`.
 *
 * Real pipeline (ingest → hierarchy → parse → symbols → imports → assemble) lands in Phase 2.
 */
import { ARCHVIZ_CORE_VERSION } from '@archviz/core';

export interface AnalyzeOptions {
  /** Absolute or relative path to the repository root to analyze. */
  root: string;
}

export async function analyzeRepo(_options: AnalyzeOptions): Promise<never> {
  throw new Error(`analyzeRepo not implemented yet (core v${ARCHVIZ_CORE_VERSION})`);
}
