import { buildApp } from './app';

/** The local Fastify API/host. Runs the analyzer on demand; serves the viewer in run mode. */
export const SERVER_PORT = Number(process.env.ARCHVIZ_PORT ?? 4317);

export { buildApp } from './app';

async function main(): Promise<void> {
  const app = await buildApp();
  await app.listen({ port: SERVER_PORT, host: '127.0.0.1' });
  console.log(`archviz server listening on http://127.0.0.1:${SERVER_PORT}`);
}

main().catch((error: unknown) => {
  console.error('archviz server failed to start');
  console.error(error instanceof Error ? error.message : String(error));
  process.exitCode = 1;
});
