import { stat } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { analyzeRepo } from '@archviz/analyzer';
import fastifyStatic from '@fastify/static';
import Fastify, { type FastifyInstance } from 'fastify';

/** Where the built web SPA lives (served in run mode); absent during pure-API dev. */
function webDistDir(): string {
  return resolve(dirname(fileURLToPath(import.meta.url)), '../../../apps/web/dist');
}

async function pathExists(p: string): Promise<boolean> {
  try {
    await stat(p);
    return true;
  } catch {
    return false;
  }
}

/** Build the Fastify app (no listen) — used by both the entrypoint and tests. */
export async function buildApp(): Promise<FastifyInstance> {
  const app = Fastify({ logger: false });

  app.get('/api/health', async () => ({ ok: true }));

  app.post<{ Body: { path?: unknown } }>('/api/analyze', async (request, reply) => {
    const path = request.body?.path;
    if (typeof path !== 'string' || path.trim() === '') {
      return reply.code(400).send({ error: 'Body must include a non-empty "path" string.' });
    }
    const root = resolve(path);
    const info = await stat(root).catch(() => null);
    if (!info || !info.isDirectory()) {
      return reply.code(404).send({ error: `Not a directory: ${root}` });
    }
    try {
      const graph = await analyzeRepo({ root });
      return graph;
    } catch (error) {
      request.log.error(error);
      return reply
        .code(500)
        .send({ error: error instanceof Error ? error.message : 'Analysis failed' });
    }
  });

  // Serve the built SPA when present (run mode), with SPA history fallback.
  const dist = webDistDir();
  if (await pathExists(dist)) {
    await app.register(fastifyStatic, { root: dist, prefix: '/' });
    app.setNotFoundHandler((request, reply) => {
      if (request.method === 'GET' && !request.url.startsWith('/api')) {
        return reply.sendFile('index.html');
      }
      return reply.code(404).send({ error: 'Not found' });
    });
  }

  return app;
}
