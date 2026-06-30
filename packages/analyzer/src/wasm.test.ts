import { describe, expect, it } from 'vitest';
import { createParser, loadLanguage } from './wasm';

describe('tree-sitter wasm runtime', () => {
  it('parses a TypeScript snippet without errors', async () => {
    const parser = await createParser('typescript');
    const tree = parser.parse('export function hello(name: string): string { return name; }');
    expect(tree).not.toBeNull();
    expect(tree?.rootNode.type).toBe('program');
    expect(tree?.rootNode.hasError).toBe(false);
    parser.delete();
  });

  it('parses a Python snippet', async () => {
    const parser = await createParser('python');
    const tree = parser.parse('def hello(name):\n    return name\n');
    expect(tree?.rootNode.type).toBe('module');
    expect(tree?.rootNode.hasError).toBe(false);
    parser.delete();
  });

  it('caches loaded languages', async () => {
    const a = await loadLanguage('typescript');
    const b = await loadLanguage('typescript');
    expect(a).toBe(b);
  });
});
