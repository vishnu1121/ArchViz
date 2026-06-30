import { type ArchGraph, GraphIndex } from '@archviz/core';
import { describe, expect, it } from 'vitest';
import { computeVisible } from './visible';

const graph: ArchGraph = {
  schemaVersion: 1,
  roots: ['sys'],
  nodes: [
    { id: 'sys', kind: 'system', name: 'demo' },
    { id: 'pkg', kind: 'package', name: 'core', parentId: 'sys' },
    { id: 'file', kind: 'file', name: 'a.ts', parentId: 'pkg' },
    { id: 'fn', kind: 'function', name: 'f', parentId: 'file' },
  ],
  edges: [],
};
const index = new GraphIndex(graph);

describe('computeVisible', () => {
  it('shows only roots when nothing is expanded', () => {
    expect([...computeVisible(index, new Set())]).toEqual(['sys']);
  });

  it('reveals children one level per expanded ancestor', () => {
    const visible = computeVisible(index, new Set(['sys', 'pkg']));
    expect(visible.has('file')).toBe(true);
    expect(visible.has('fn')).toBe(false); // 'file' is not expanded
  });

  it('reveals the full path when all ancestors are expanded', () => {
    const visible = computeVisible(index, new Set(['sys', 'pkg', 'file']));
    expect([...visible].sort()).toEqual(['file', 'fn', 'pkg', 'sys']);
  });
});
