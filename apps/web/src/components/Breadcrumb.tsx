import { useViewer } from '../store';

/** The trail from the root down to the selected node — your "you are here" in the map. */
export function Breadcrumb() {
  const index = useViewer((s) => s.index);
  const selectedId = useViewer((s) => s.selectedId);
  const select = useViewer((s) => s.select);

  if (!index || !selectedId) return null;
  const node = index.node(selectedId);
  if (!node) return null;

  const trail = [...index.ancestors(selectedId).reverse(), node];

  return (
    <nav className="flex items-center gap-1 overflow-x-auto text-sm text-neutral-400">
      {trail.map((n, i) => (
        <span key={n.id} className="flex items-center gap-1 whitespace-nowrap">
          {i > 0 ? <span className="text-neutral-600">/</span> : null}
          <button
            type="button"
            onClick={() => select(n.id)}
            className={
              n.id === selectedId
                ? 'font-medium text-neutral-100'
                : 'hover:text-neutral-200'
            }
          >
            {n.name}
          </button>
        </span>
      ))}
    </nav>
  );
}
