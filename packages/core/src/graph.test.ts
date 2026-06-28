import { describe, expect, it } from 'vitest';
import { GraphIndex, parseGraph, safeParseGraph } from './graph';
import type { ArchGraph } from './types';

const sample: ArchGraph = {
  schemaVersion: 1,
  roots: ['sys'],
  nodes: [
    { id: 'sys', kind: 'system', name: 'demo' },
    { id: 'pkg', kind: 'package', name: 'core', parentId: 'sys' },
    { id: 'file', kind: 'file', name: 'index.ts', parentId: 'pkg', filePath: 'core/index.ts' },
    { id: 'fn', kind: 'function', name: 'main', parentId: 'file' },
  ],
  edges: [
    { id: 'e1', source: 'file', target: 'fn', kind: 'contains' },
    { id: 'e2', source: 'pkg', target: 'sys', kind: 'depends' },
  ],
};

describe('parseGraph', () => {
  it('accepts a valid graph', () => {
    expect(() => parseGraph(sample)).not.toThrow();
  });

  it('rejects a graph with the wrong schema version', () => {
    const bad = { ...sample, schemaVersion: 2 };
    expect(safeParseGraph(bad).success).toBe(false);
  });

  it('rejects a node missing required fields', () => {
    const bad = { ...sample, nodes: [{ id: 'x' }] };
    expect(safeParseGraph(bad).success).toBe(false);
  });
});

describe('GraphIndex', () => {
  const idx = new GraphIndex(sample);

  it('looks up nodes and direct children', () => {
    expect(idx.node('pkg')?.name).toBe('core');
    expect(idx.children('sys').map((n) => n.id)).toEqual(['pkg']);
    expect(idx.hasChildren('file')).toBe(true);
    expect(idx.hasChildren('fn')).toBe(false);
  });

  it('returns the roots in order', () => {
    expect(idx.roots().map((n) => n.id)).toEqual(['sys']);
  });

  it('walks ancestors up to the root', () => {
    expect(idx.ancestors('fn').map((n) => n.id)).toEqual(['file', 'pkg', 'sys']);
  });

  it('collects all descendants', () => {
    expect(
      idx
        .descendants('sys')
        .map((n) => n.id)
        .sort(),
    ).toEqual(['file', 'fn', 'pkg']);
  });

  it('exposes outgoing and incoming edges', () => {
    expect(idx.edgesFrom('pkg').map((e) => e.kind)).toContain('depends');
    expect(idx.edgesTo('fn').map((e) => e.kind)).toContain('contains');
  });

  it('reports counts', () => {
    expect(idx.nodeCount).toBe(4);
    expect(idx.edgeCount).toBe(2);
  });
});
