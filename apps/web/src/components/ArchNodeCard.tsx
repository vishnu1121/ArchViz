import type { NodeKind } from '@archviz/core';
import { Handle, type Node, type NodeProps, Position } from '@xyflow/react';
import { KIND_META } from '../lib/nodeStyle';

export interface ArchNodeData {
  label: string;
  kind: NodeKind;
  hasChildren: boolean;
  expanded: boolean;
  [key: string]: unknown;
}

export type ArchFlowNode = Node<ArchNodeData, 'arch'>;

export function ArchNodeCard({ data, selected }: NodeProps<ArchFlowNode>) {
  const meta = KIND_META[data.kind];
  return (
    <div
      className="flex items-center gap-2.5 rounded-lg border bg-neutral-900/95 px-3 py-2 shadow-md transition-shadow"
      style={{
        width: 210,
        height: 52,
        borderColor: selected ? meta.color : 'rgba(255,255,255,0.10)',
        boxShadow: selected ? `0 0 0 2px ${meta.color}55` : undefined,
      }}
    >
      <Handle type="target" position={Position.Left} style={{ opacity: 0 }} />
      <span
        className="grid h-7 w-7 shrink-0 place-items-center rounded-md text-sm font-bold"
        style={{ color: meta.color, background: `${meta.color}1a` }}
      >
        {meta.icon}
      </span>
      <div className="min-w-0 flex-1">
        <div className="text-[10px] uppercase tracking-wide text-neutral-500">{meta.label}</div>
        <div className="truncate text-sm font-medium text-neutral-100" title={data.label}>
          {data.label}
        </div>
      </div>
      {data.hasChildren ? (
        <span
          className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-neutral-800 text-xs text-neutral-300"
          aria-hidden
        >
          {data.expanded ? '−' : '+'}
        </span>
      ) : null}
      <Handle type="source" position={Position.Right} style={{ opacity: 0 }} />
    </div>
  );
}
