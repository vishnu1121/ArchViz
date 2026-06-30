#!/usr/bin/env node
import { writeFile } from 'node:fs/promises';
import { analyzeRepo } from './analyze';

const USAGE = 'usage: archviz analyze <repo-path> [-o graph.json] [--pretty]';

async function run(argv: string[]): Promise<number> {
  const [command, ...rest] = argv;
  if (command !== 'analyze') {
    console.log(USAGE);
    return command ? 1 : 0;
  }

  let target: string | undefined;
  let out: string | undefined;
  let pretty = false;
  for (let i = 0; i < rest.length; i++) {
    const arg = rest[i];
    if (arg === '-o' || arg === '--out') {
      i += 1;
      out = rest[i];
    } else if (arg === '--pretty') {
      pretty = true;
    } else if (arg && !arg.startsWith('-')) {
      target = arg;
    }
  }

  if (!target) {
    console.error('error: missing <repo-path>');
    console.error(USAGE);
    return 1;
  }

  const graph = await analyzeRepo({ root: target });
  const json = JSON.stringify(graph, null, pretty ? 2 : 0);

  if (out) {
    await writeFile(out, json, 'utf8');
    console.error(`archviz: ${graph.nodes.length} nodes, ${graph.edges.length} edges → ${out}`);
  } else {
    process.stdout.write(`${json}\n`);
  }
  return 0;
}

run(process.argv.slice(2))
  .then((code) => {
    process.exitCode = code;
  })
  .catch((error: unknown) => {
    console.error('archviz: analysis failed');
    console.error(error instanceof Error ? error.message : String(error));
    process.exitCode = 1;
  });
