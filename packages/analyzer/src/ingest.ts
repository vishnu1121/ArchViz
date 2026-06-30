import { globby } from 'globby';
import { toPosix } from './paths';

const DEFAULT_IGNORES = [
  '**/node_modules/**',
  '**/.git/**',
  '**/dist/**',
  '**/build/**',
  '**/out/**',
  '**/coverage/**',
  '**/.archviz/**',
  '**/*.min.js',
  '**/*.d.ts',
];

/** Collect repo-relative posix paths of source files matching the given extensions. */
export async function collectSourceFiles(root: string, extensions: string[]): Promise<string[]> {
  const patterns = extensions.map((ext) => `**/*${ext}`);
  const files = await globby(patterns, {
    cwd: root,
    gitignore: true,
    dot: false,
    ignore: DEFAULT_IGNORES,
    absolute: false,
    onlyFiles: true,
  });
  return files.map(toPosix).sort();
}

/** Find directories that look like packages (have a manifest), as a repo-relative set. */
export async function findPackageDirs(root: string): Promise<Set<string>> {
  const manifests = await globby(
    ['**/package.json', '**/pyproject.toml', '**/setup.py', '**/__init__.py'],
    { cwd: root, gitignore: true, dot: false, ignore: DEFAULT_IGNORES, absolute: false },
  );
  const dirs = new Set<string>();
  for (const manifest of manifests) {
    const posix = toPosix(manifest);
    const slash = posix.lastIndexOf('/');
    dirs.add(slash < 0 ? '' : posix.slice(0, slash));
  }
  return dirs;
}
