import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import type { FastifyInstance } from 'fastify';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { buildApp } from './app';

const here = dirname(fileURLToPath(import.meta.url));
const sampleTs = resolve(here, '../../../fixtures/sample-ts');

let app: FastifyInstance;
beforeAll(async () => {
  app = await buildApp();
  await app.ready();
});
afterAll(async () => {
  await app.close();
});

describe('server', () => {
  it('reports health', async () => {
    const res = await app.inject({ method: 'GET', url: '/api/health' });
    expect(res.statusCode).toBe(200);
    expect(res.json()).toEqual({ ok: true });
  });

  it('analyzes a repo path into a valid graph', async () => {
    const res = await app.inject({ method: 'POST', url: '/api/analyze', payload: { path: sampleTs } });
    expect(res.statusCode).toBe(200);
    const graph = res.json() as {
      roots: string[];
      nodes: Array<{ kind: string; name: string }>;
    };
    expect(graph.roots).toEqual(['sys']);
    expect(graph.nodes.some((n) => n.kind === 'class' && n.name === 'User')).toBe(true);
  });

  it('rejects a missing path with 400', async () => {
    const res = await app.inject({ method: 'POST', url: '/api/analyze', payload: {} });
    expect(res.statusCode).toBe(400);
  });

  it('returns 404 for a non-directory', async () => {
    const res = await app.inject({
      method: 'POST',
      url: '/api/analyze',
      payload: { path: `${sampleTs}/does-not-exist` },
    });
    expect(res.statusCode).toBe(404);
  });
});
