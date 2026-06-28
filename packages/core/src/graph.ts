import { ArchGraphSchema } from './types';
import type { ArchEdge, ArchGraph, ArchNode } from './types';

/** Parse + validate unknown JSON into an ArchGraph (throws on invalid input). */
export function parseGraph(data: unknown): ArchGraph {
  return ArchGraphSchema.parse(data);
}

/** Non-throwing validation — returns a zod SafeParseReturnType. */
export function safeParseGraph(data: unknown) {
  return ArchGraphSchema.safeParse(data);
}

/**
 * Precomputed indexes over an ArchGraph for O(1) lookups and cheap traversal.
 * The web viewer uses this to expand/collapse the hierarchy lazily.
 */
export class GraphIndex {
  readonly graph: ArchGraph;
  #byId = new Map<string, ArchNode>();
  #children = new Map<string, ArchNode[]>();
  #outEdges = new Map<string, ArchEdge[]>();
  #inEdges = new Map<string, ArchEdge[]>();

  constructor(graph: ArchGraph) {
    this.graph = graph;
    for (const node of graph.nodes) {
      this.#byId.set(node.id, node);
    }
    for (const node of graph.nodes) {
      if (node.parentId !== undefined) {
        push(this.#children, node.parentId, node);
      }
    }
    for (const edge of graph.edges) {
      push(this.#outEdges, edge.source, edge);
      push(this.#inEdges, edge.target, edge);
    }
  }

  node(id: string): ArchNode | undefined {
    return this.#byId.get(id);
  }

  has(id: string): boolean {
    return this.#byId.has(id);
  }

  /** Direct children of a node (one level down). */
  children(id: string): ArchNode[] {
    return this.#children.get(id) ?? [];
  }

  hasChildren(id: string): boolean {
    return (this.#children.get(id)?.length ?? 0) > 0;
  }

  /** Top-level nodes, in declared order. */
  roots(): ArchNode[] {
    const out: ArchNode[] = [];
    for (const id of this.graph.roots) {
      const node = this.#byId.get(id);
      if (node) out.push(node);
    }
    return out;
  }

  /** Ancestors from immediate parent up to the root (the breadcrumb trail). */
  ancestors(id: string): ArchNode[] {
    const out: ArchNode[] = [];
    const seen = new Set<string>([id]);
    let current = this.#byId.get(id);
    while (current?.parentId !== undefined && !seen.has(current.parentId)) {
      seen.add(current.parentId);
      const parent = this.#byId.get(current.parentId);
      if (!parent) break;
      out.push(parent);
      current = parent;
    }
    return out;
  }

  /** All descendants (depth-first), excluding the node itself. */
  descendants(id: string): ArchNode[] {
    const out: ArchNode[] = [];
    const stack = [...this.children(id)];
    while (stack.length > 0) {
      const node = stack.pop();
      if (!node) continue;
      out.push(node);
      const kids = this.#children.get(node.id);
      if (kids) stack.push(...kids);
    }
    return out;
  }

  edgesFrom(id: string): ArchEdge[] {
    return this.#outEdges.get(id) ?? [];
  }

  edgesTo(id: string): ArchEdge[] {
    return this.#inEdges.get(id) ?? [];
  }

  get nodeCount(): number {
    return this.#byId.size;
  }

  get edgeCount(): number {
    return this.graph.edges.length;
  }
}

function push<K, V>(map: Map<K, V[]>, key: K, value: V): void {
  const existing = map.get(key);
  if (existing) existing.push(value);
  else map.set(key, [value]);
}
