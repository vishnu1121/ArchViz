import { type ArchGraph, GraphIndex } from '@archviz/core';
import { create } from 'zustand';

interface ViewerState {
  graph: ArchGraph | null;
  index: GraphIndex | null;
  /** Node ids whose children are revealed. */
  expanded: Set<string>;
  selectedId: string | null;
  loading: boolean;
  error: string | null;

  setGraph: (graph: ArchGraph) => void;
  setError: (message: string) => void;
  /** Reveal/hide a node's children. */
  toggleExpand: (id: string) => void;
  /** Ensure a node and its ancestors are expanded (used when jumping to a node). */
  revealPath: (id: string) => void;
  select: (id: string | null) => void;
}

export const useViewer = create<ViewerState>((set) => ({
  graph: null,
  index: null,
  expanded: new Set<string>(),
  selectedId: null,
  loading: true,
  error: null,

  setGraph: (graph) => {
    const index = new GraphIndex(graph);
    set({
      graph,
      index,
      expanded: new Set(graph.roots), // start with the top level revealed
      selectedId: graph.roots[0] ?? null,
      loading: false,
      error: null,
    });
  },

  setError: (message) => set({ error: message, loading: false }),

  toggleExpand: (id) =>
    set((state) => {
      const expanded = new Set(state.expanded);
      if (expanded.has(id)) expanded.delete(id);
      else expanded.add(id);
      return { expanded };
    }),

  revealPath: (id) =>
    set((state) => {
      if (!state.index) return {};
      const expanded = new Set(state.expanded);
      for (const ancestor of state.index.ancestors(id)) expanded.add(ancestor.id);
      return { expanded };
    }),

  select: (id) => set({ selectedId: id }),
}));
