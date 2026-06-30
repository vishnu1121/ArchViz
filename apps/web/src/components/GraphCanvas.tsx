import {
  Background,
  Controls,
  type Edge,
  MiniMap,
  type NodeMouseHandler,
  ReactFlow,
  useEdgesState,
  useNodesState,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import { useEffect, useMemo } from 'react';
import { NODE_HEIGHT, NODE_WIDTH, layoutTree } from '../lib/layout';
import { KIND_META } from '../lib/nodeStyle';
import { computeVisible } from '../lib/visible';
import { useViewer } from '../store';
import { type ArchFlowNode, ArchNodeCard } from './ArchNodeCard';

const nodeTypes = { arch: ArchNodeCard };

export function GraphCanvas() {
  const index = useViewer((s) => s.index);
  const expanded = useViewer((s) => s.expanded);
  const selectedId = useViewer((s) => s.selectedId);
  const select = useViewer((s) => s.select);
  const toggleExpand = useViewer((s) => s.toggleExpand);

  // Layout depends only on which nodes are visible — NOT on selection, so selecting a
  // node never reshuffles the diagram.
  const layout = useMemo(() => {
    if (!index) return null;
    const visible = computeVisible(index, expanded);
    const ids = [...visible];
    const contains = index.graph.edges.filter(
      (e) => e.kind === 'contains' && visible.has(e.source) && visible.has(e.target),
    );
    const rels = index.graph.edges.filter(
      (e) => e.kind !== 'contains' && visible.has(e.source) && visible.has(e.target),
    );
    return { ids, positions: layoutTree(ids, contains), contains, rels };
  }, [index, expanded]);

  const [nodes, setNodes, onNodesChange] = useNodesState<ArchFlowNode>([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState<Edge>([]);

  useEffect(() => {
    if (!index || !layout) return;
    const nextNodes: ArchFlowNode[] = layout.ids.map((id) => {
      const node = index.node(id);
      const pos = layout.positions.get(id) ?? { x: 0, y: 0 };
      return {
        id,
        type: 'arch',
        position: pos,
        selected: id === selectedId,
        width: NODE_WIDTH,
        height: NODE_HEIGHT,
        data: {
          label: node?.name ?? id,
          kind: node?.kind ?? 'file',
          hasChildren: index.hasChildren(id),
          expanded: expanded.has(id),
        },
      };
    });

    const nextEdges: Edge[] = [];
    for (const e of layout.contains) {
      nextEdges.push({
        id: e.id,
        source: e.source,
        target: e.target,
        type: 'smoothstep',
        style: { stroke: 'rgba(255,255,255,0.12)' },
      });
    }
    for (const e of layout.rels) {
      const hot = selectedId === e.source || selectedId === e.target;
      nextEdges.push({
        id: e.id,
        source: e.source,
        target: e.target,
        type: 'smoothstep',
        animated: hot,
        style: {
          stroke: hot ? KIND_META.module.color : 'rgba(56,189,248,0.25)',
          strokeDasharray: '5 4',
          strokeWidth: hot ? 2 : 1,
        },
        zIndex: hot ? 10 : 0,
      });
    }

    setNodes(nextNodes);
    setEdges(nextEdges);
  }, [index, layout, selectedId, expanded, setNodes, setEdges]);

  const onNodeClick: NodeMouseHandler = (_event, node) => {
    select(node.id);
    toggleExpand(node.id);
  };

  return (
    <ReactFlow
      nodes={nodes}
      edges={edges}
      nodeTypes={nodeTypes}
      onNodesChange={onNodesChange}
      onEdgesChange={onEdgesChange}
      onNodeClick={onNodeClick}
      onPaneClick={() => select(null)}
      nodesDraggable={false}
      fitView
      minZoom={0.1}
      maxZoom={2}
      proOptions={{ hideAttribution: true }}
    >
      <Background color="rgba(255,255,255,0.06)" gap={22} />
      <Controls showInteractive={false} />
      <MiniMap
        pannable
        zoomable
        maskColor="rgba(0,0,0,0.6)"
        nodeColor={(n) => {
          const kind = (n.data as { kind?: keyof typeof KIND_META }).kind;
          return kind ? KIND_META[kind].color : '#52525b';
        }}
      />
    </ReactFlow>
  );
}
