/** POSIX-style path helpers — the analyzer works entirely in forward-slash repo-relative
 * paths (as globby yields), independent of the host OS. */

export function toPosix(p: string): string {
  return p.replace(/\\/g, '/');
}

export function posixDirname(p: string): string {
  const i = p.lastIndexOf('/');
  return i <= 0 ? '' : p.slice(0, i);
}

export function posixBasename(p: string): string {
  const i = p.lastIndexOf('/');
  return i < 0 ? p : p.slice(i + 1);
}

export function posixJoin(...parts: string[]): string {
  return parts.filter((p) => p.length > 0).join('/');
}

/** Resolve `.` and `..` segments. Leading `..` are preserved. */
export function posixNormalize(p: string): string {
  const out: string[] = [];
  for (const seg of p.split('/')) {
    if (seg === '' || seg === '.') continue;
    if (seg === '..') {
      const last = out[out.length - 1];
      if (out.length > 0 && last !== '..') out.pop();
      else out.push('..');
    } else {
      out.push(seg);
    }
  }
  return out.join('/');
}

export function extname(p: string): string {
  const base = posixBasename(p);
  const i = base.lastIndexOf('.');
  return i <= 0 ? '' : base.slice(i);
}
