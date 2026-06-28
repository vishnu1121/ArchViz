import { ARCHVIZ_CORE_VERSION } from '@archviz/core';

export default function App() {
  return (
    <div className="flex h-full flex-col items-center justify-center gap-2 bg-neutral-950 text-neutral-100">
      <h1 className="text-3xl font-semibold tracking-tight">ArchViz</h1>
      <p className="text-neutral-400">
        Interactive architecture explorer — core v{ARCHVIZ_CORE_VERSION}
      </p>
      <p className="text-sm text-neutral-500">The map renders in Phase 3.</p>
    </div>
  );
}
