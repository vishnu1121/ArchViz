import { type ArchGraph, parseGraph } from '@archviz/core';

/**
 * Load an architecture graph. For now this reads a bundled sample produced by the analyzer;
 * Phase 5 swaps the URL for the local server's `/api/analyze` endpoint.
 */
export async function loadGraph(url = '/sample-graph.json'): Promise<ArchGraph> {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Failed to load graph (${response.status} ${response.statusText})`);
  }
  const data: unknown = await response.json();
  return parseGraph(data);
}
