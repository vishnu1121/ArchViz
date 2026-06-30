import { ReactFlowProvider } from '@xyflow/react';
import { type FormEvent, type ReactNode, useEffect, useState } from 'react';
import { Breadcrumb } from './components/Breadcrumb';
import { DetailPanel } from './components/DetailPanel';
import { GraphCanvas } from './components/GraphCanvas';
import { loadGraph } from './lib/loadGraph';
import { KIND_META } from './lib/nodeStyle';
import { useViewer } from './store';

function Centered({ children }: { children: ReactNode }) {
  return <div className="grid h-full place-items-center text-neutral-500">{children}</div>;
}

function RepoBar() {
  const analyze = useViewer((s) => s.analyze);
  const loading = useViewer((s) => s.loading);
  const [path, setPath] = useState('');

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = path.trim();
    if (trimmed) analyze(trimmed);
  };

  return (
    <form onSubmit={submit} className="flex items-center gap-1.5">
      <input
        value={path}
        onChange={(e) => setPath(e.target.value)}
        placeholder="/path/to/a/repo to analyze"
        spellCheck={false}
        className="w-64 rounded-md border border-white/10 bg-neutral-900 px-2.5 py-1 text-sm text-neutral-100 outline-none placeholder:text-neutral-600 focus:border-sky-500"
      />
      <button
        type="submit"
        disabled={loading}
        className="rounded-md bg-sky-600 px-3 py-1 text-sm font-medium text-white hover:bg-sky-500 disabled:opacity-50"
      >
        {loading ? '…' : 'Analyze'}
      </button>
    </form>
  );
}

function Legend() {
  return (
    <div className="hidden items-center gap-3 xl:flex">
      {Object.entries(KIND_META).map(([kind, meta]) => (
        <span key={kind} className="flex items-center gap-1 text-xs text-neutral-400">
          <span style={{ color: meta.color }}>{meta.icon}</span>
          {meta.label}
        </span>
      ))}
    </div>
  );
}

export default function App() {
  const loading = useViewer((s) => s.loading);
  const error = useViewer((s) => s.error);
  const graph = useViewer((s) => s.graph);
  const setGraph = useViewer((s) => s.setGraph);
  const setError = useViewer((s) => s.setError);

  useEffect(() => {
    loadGraph()
      .then(setGraph)
      .catch((e: unknown) => setError(e instanceof Error ? e.message : String(e)));
  }, [setGraph, setError]);

  const repoName = graph?.nodes.find((n) => n.id === 'sys')?.name ?? '';

  return (
    <div className="flex h-full flex-col bg-neutral-950 text-neutral-100">
      <header className="flex flex-col gap-2 border-b border-white/10 px-4 py-2.5">
        <div className="flex items-center gap-4">
          <div className="flex items-baseline gap-2">
            <span className="text-lg font-semibold tracking-tight">ArchViz</span>
            {repoName ? <span className="text-sm text-neutral-500">/ {repoName}</span> : null}
          </div>
          <RepoBar />
          <div className="flex-1" />
          <Legend />
        </div>
        <div className="min-h-[20px]">
          <Breadcrumb />
        </div>
      </header>

      <div className="flex min-h-0 flex-1">
        <main className="relative flex-1">
          {loading ? (
            <Centered>Loading graph…</Centered>
          ) : error ? (
            <Centered>
              <span className="max-w-md text-center text-rose-400">⚠ {error}</span>
            </Centered>
          ) : (
            <ReactFlowProvider>
              <GraphCanvas />
            </ReactFlowProvider>
          )}
        </main>
        <DetailPanel />
      </div>
    </div>
  );
}
