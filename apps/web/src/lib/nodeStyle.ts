import type { NodeKind } from '@archviz/core';

export interface KindMeta {
  label: string;
  color: string;
  icon: string;
}

/** Visual identity per node kind — color + glyph, used by nodes, legend, and panels. */
export const KIND_META: Record<NodeKind, KindMeta> = {
  system: { label: 'System', color: '#a78bfa', icon: '◆' },
  subsystem: { label: 'Subsystem', color: '#8b5cf6', icon: '◈' },
  module: { label: 'Module', color: '#38bdf8', icon: '▦' },
  package: { label: 'Package', color: '#34d399', icon: '▣' },
  file: { label: 'File', color: '#fbbf24', icon: '▢' },
  class: { label: 'Class', color: '#fb7185', icon: '◧' },
  function: { label: 'Function', color: '#94a3b8', icon: 'ƒ' },
};
