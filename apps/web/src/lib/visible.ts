import type { GraphIndex } from '@archviz/core';

/**
 * Progressive disclosure: a node is visible if it is a root, or its parent is visible AND
 * expanded. Only the expanded subtree is ever materialised — this keeps the rendered node
 * count low no matter how large the underlying graph is.
 */
export function computeVisible(index: GraphIndex, expanded: ReadonlySet<string>): Set<string> {
  const visible = new Set<string>();
  const stack: string[] = [];
  for (const root of index.roots()) {
    visible.add(root.id);
    stack.push(root.id);
  }
  while (stack.length > 0) {
    const id = stack.pop();
    if (!id || !expanded.has(id)) continue;
    for (const child of index.children(id)) {
      if (!visible.has(child.id)) {
        visible.add(child.id);
        stack.push(child.id);
      }
    }
  }
  return visible;
}
