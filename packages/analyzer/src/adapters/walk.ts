import type { Node } from 'web-tree-sitter';
import type { ExtractedSymbol, SymbolSpec } from './types';

/** Visit every named descendant (and the root), depth-first. */
export function eachNamedDescendant(root: Node, visit: (node: Node) => void): void {
  const stack: Node[] = [root];
  while (stack.length > 0) {
    const node = stack.pop();
    if (!node) continue;
    visit(node);
    const kids = node.namedChildren;
    for (let i = kids.length - 1; i >= 0; i--) {
      const kid = kids[i];
      if (kid) stack.push(kid);
    }
  }
}

/** Extract class/function symbols, nesting children under enclosing classes. */
export function extractSymbolsBySpec(root: Node, specs: SymbolSpec[]): ExtractedSymbol[] {
  const byType = new Map<string, SymbolSpec>();
  for (const spec of specs) byType.set(spec.nodeType, spec);
  const out: ExtractedSymbol[] = [];

  const visit = (node: Node, container: string | undefined): void => {
    const spec = byType.get(node.type);
    let childContainer = container;
    if (spec) {
      const nameNode = node.childForFieldName(spec.nameField);
      const name = nameNode?.text ?? '<anonymous>';
      const localId = `${container ? `${container}/` : ''}${name}@${node.startPosition.row}`;
      out.push({
        name,
        kind: spec.kind,
        localId,
        containerId: container,
        startLine: node.startPosition.row,
        startColumn: node.startPosition.column,
        endLine: node.endPosition.row,
        endColumn: node.endPosition.column,
      });
      if (spec.isContainer) childContainer = localId;
    }
    for (const kid of node.namedChildren) {
      if (kid) visit(kid, childContainer);
    }
  };

  visit(root, undefined);
  return out;
}

/** Strip matching surrounding quotes/backticks from a string literal's text. */
export function stripQuotes(text: string): string {
  if (text.length >= 2) {
    const first = text[0];
    const last = text[text.length - 1];
    if ((first === '"' || first === "'" || first === '`') && first === last) {
      return text.slice(1, -1);
    }
  }
  return text;
}
