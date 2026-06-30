import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { GraphIndex } from '@archviz/core';
import { describe, expect, it } from 'vitest';
import { analyzeRepo } from './analyze';

const here = dirname(fileURLToPath(import.meta.url));
const fixtures = resolve(here, '../../../fixtures');

describe('analyzeRepo — TypeScript fixture', () => {
  it('builds a system→file→class→method hierarchy with import edges', async () => {
    const graph = await analyzeRepo({ root: resolve(fixtures, 'sample-ts') });
    const idx = new GraphIndex(graph);

    expect(graph.roots).toEqual(['sys']);
    expect(idx.node('sys')?.kind).toBe('system');

    const filePaths = graph.nodes.filter((n) => n.kind === 'file').map((n) => n.filePath);
    expect(filePaths).toContain('src/math.ts');
    expect(filePaths).toContain('src/user.ts');

    // class + its method nest correctly
    const userClass = graph.nodes.find((n) => n.kind === 'class' && n.name === 'User');
    expect(userClass).toBeDefined();
    const greet = graph.nodes.find((n) => n.kind === 'function' && n.name === 'greet');
    expect(greet?.parentId).toBe(userClass?.id);

    // top-level functions in math.ts
    const mathFns = graph.nodes
      .filter((n) => n.kind === 'function' && n.filePath === 'src/math.ts')
      .map((n) => n.name);
    expect(mathFns).toContain('add');
    expect(mathFns).toContain('subtract');

    // resolved relative import: user.ts → math.ts
    const importEdges = graph.edges.filter((e) => e.kind === 'imports');
    expect(
      importEdges.some((e) => e.source === 'file:src/user.ts' && e.target === 'file:src/math.ts'),
    ).toBe(true);
  });
});

describe('analyzeRepo — Python fixture', () => {
  it('extracts classes/methods and resolves relative imports', async () => {
    const graph = await analyzeRepo({ root: resolve(fixtures, 'sample-py') });

    const thing = graph.nodes.find((n) => n.kind === 'class' && n.name === 'Thing');
    expect(thing).toBeDefined();
    const method = graph.nodes.find((n) => n.kind === 'function' && n.name === 'method');
    expect(method?.parentId).toBe(thing?.id);

    // `from .util import ...` in app/main.py → app/util.py
    const importEdges = graph.edges.filter((e) => e.kind === 'imports');
    expect(
      importEdges.some((e) => e.source === 'file:app/main.py' && e.target === 'file:app/util.py'),
    ).toBe(true);
  });
});
