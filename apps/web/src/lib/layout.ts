import dagre from '@dagrejs/dagre';

export const NODE_WIDTH = 210;
export const NODE_HEIGHT = 52;

export interface LayoutEdge {
  source: string;
  target: string;
}

export interface XY {
  x: number;
  y: number;
}

/** Lay out the visible nodes as a hierarchy using dagre, keyed off the contains edges. */
export function layoutTree(
  nodeIds: string[],
  containsEdges: LayoutEdge[],
  direction: 'LR' | 'TB' = 'LR',
): Map<string, XY> {
  const g = new dagre.graphlib.Graph();
  g.setGraph({ rankdir: direction, nodesep: 18, ranksep: 80, marginx: 24, marginy: 24 });
  g.setDefaultEdgeLabel(() => ({}));

  for (const id of nodeIds) {
    g.setNode(id, { width: NODE_WIDTH, height: NODE_HEIGHT });
  }
  for (const edge of containsEdges) {
    if (g.hasNode(edge.source) && g.hasNode(edge.target)) {
      g.setEdge(edge.source, edge.target);
    }
  }

  dagre.layout(g);

  const positions = new Map<string, XY>();
  for (const id of nodeIds) {
    const node = g.node(id) as { x: number; y: number } | undefined;
    if (node) {
      positions.set(id, { x: node.x - NODE_WIDTH / 2, y: node.y - NODE_HEIGHT / 2 });
    }
  }
  return positions;
}
