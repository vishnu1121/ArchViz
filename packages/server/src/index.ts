/**
 * @archviz/server — local Fastify API that runs the analyzer on a chosen path and serves
 * the viewer. Routes (`POST /api/analyze`, static SPA) land in Phase 5.
 */

export const SERVER_PORT = Number(process.env.ARCHVIZ_PORT ?? 4317);

export function describeServer(): string {
  return `@archviz/server (port ${SERVER_PORT}) — routes added in Phase 5`;
}
