#!/usr/bin/env node
/**
 * archviz CLI — `archviz analyze <repo> [-o graph.json]`.
 * Full argument handling + output lands in Phase 2; this is the entrypoint stub.
 */

function main(argv: string[]): void {
  const [command] = argv;
  if (command !== 'analyze') {
    console.log('usage: archviz analyze <repo-path> [-o graph.json]');
    process.exitCode = command ? 1 : 0;
    return;
  }
  console.log('archviz analyze: not implemented yet (Phase 2)');
  process.exitCode = 1;
}

main(process.argv.slice(2));
