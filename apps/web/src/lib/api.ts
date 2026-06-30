import { type ArchGraph, parseGraph } from '@archviz/core';

/** Ask the local server to analyze a repo path and return its validated graph. */
export async function analyzePath(path: string): Promise<ArchGraph> {
  const res = await fetch('/api/analyze', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ path }),
  });
  if (!res.ok) {
    let message = `${res.status} ${res.statusText}`;
    try {
      const body = (await res.json()) as { error?: string };
      if (body.error) message = body.error;
    } catch {
      // non-JSON error body — keep the status text
    }
    throw new Error(message);
  }
  return parseGraph(await res.json());
}
