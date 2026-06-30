import type { ArchEdge } from '@archviz/core';
import { KIND_META } from '../lib/nodeStyle';
import { useViewer } from '../store';

function RelationList({
  title,
  edges,
  pick,
  onPick,
}: {
  title: string;
  edges: ArchEdge[];
  pick: (e: ArchEdge) => string;
  onPick: (id: string) => void;
}) {
  if (edges.length === 0) return null;
  return (
    <section className="mt-4">
      <h3 className="mb-1.5 text-[11px] font-semibold uppercase tracking-wide text-neutral-500">
        {title} ({edges.length})
      </h3>
      <ul className="flex flex-col gap-1">
        {edges.map((e) => {
          const id = pick(e);
          return (
            <li key={e.id}>
              <button
                type="button"
                onClick={() => onPick(id)}
                className="w-full truncate rounded px-2 py-1 text-left text-sm text-neutral-300 hover:bg-neutral-800"
                title={id}
              >
                <span className="text-neutral-500">{e.kind} →</span> {id.replace(/^[a-z]+:/, '')}
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

export function DetailPanel() {
  const index = useViewer((s) => s.index);
  const selectedId = useViewer((s) => s.selectedId);
  const select = useViewer((s) => s.select);
  const revealPath = useViewer((s) => s.revealPath);

  const jump = (id: string) => {
    revealPath(id);
    select(id);
  };

  if (!index || !selectedId) {
    return (
      <aside className="w-80 shrink-0 border-l border-white/10 bg-neutral-900 p-4 text-sm text-neutral-500">
        Select a node to inspect it — its place in the hierarchy and what it depends on.
      </aside>
    );
  }

  const node = index.node(selectedId);
  if (!node) return null;
  const meta = KIND_META[node.kind];
  const children = index.children(selectedId);
  const dependsOn = index.edgesFrom(selectedId).filter((e) => e.kind !== 'contains');
  const dependedOnBy = index.edgesTo(selectedId).filter((e) => e.kind !== 'contains');

  return (
    <aside className="flex w-80 shrink-0 flex-col overflow-y-auto border-l border-white/10 bg-neutral-900 p-4">
      <div className="flex items-center gap-2">
        <span
          className="grid h-8 w-8 place-items-center rounded-md text-base font-bold"
          style={{ color: meta.color, background: `${meta.color}1a` }}
        >
          {meta.icon}
        </span>
        <div className="min-w-0">
          <div className="text-[11px] uppercase tracking-wide text-neutral-500">{meta.label}</div>
          <div className="truncate text-base font-semibold text-neutral-100" title={node.name}>
            {node.name}
          </div>
        </div>
      </div>

      {node.filePath ? (
        <p className="mt-3 break-all rounded bg-neutral-950 px-2 py-1.5 font-mono text-xs text-neutral-400">
          {node.filePath}
          {node.range ? `:${node.range.startLine + 1}` : ''}
        </p>
      ) : null}

      {children.length > 0 ? (
        <section className="mt-4">
          <h3 className="mb-1.5 text-[11px] font-semibold uppercase tracking-wide text-neutral-500">
            Contains ({children.length})
          </h3>
          <ul className="flex flex-col gap-1">
            {children.map((c) => {
              const cm = KIND_META[c.kind];
              return (
                <li key={c.id}>
                  <button
                    type="button"
                    onClick={() => jump(c.id)}
                    className="flex w-full items-center gap-2 truncate rounded px-2 py-1 text-left text-sm text-neutral-300 hover:bg-neutral-800"
                  >
                    <span style={{ color: cm.color }}>{cm.icon}</span>
                    <span className="truncate">{c.name}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </section>
      ) : null}

      <RelationList title="Depends on" edges={dependsOn} pick={(e) => e.target} onPick={jump} />
      <RelationList
        title="Depended on by"
        edges={dependedOnBy}
        pick={(e) => e.source}
        onPick={jump}
      />
    </aside>
  );
}
