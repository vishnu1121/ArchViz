import { extname } from '../paths';
import { javascriptAdapter } from './javascript';
import { pythonAdapter } from './python';
import type { LanguageAdapter } from './types';

export * from './types';

/** All registered language adapters. Add a language by appending its adapter here. */
export const adapters: LanguageAdapter[] = [javascriptAdapter, pythonAdapter];

const byExtension = new Map<string, LanguageAdapter>();
for (const adapter of adapters) {
  for (const ext of adapter.extensions) byExtension.set(ext, adapter);
}

/** Every file extension any adapter can handle (e.g. ".ts", ".py"). */
export const supportedExtensions: string[] = [...byExtension.keys()];

/** Find the adapter responsible for a given file, or undefined. */
export function adapterForFile(path: string): LanguageAdapter | undefined {
  return byExtension.get(extname(path));
}
