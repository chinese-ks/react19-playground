import { useMemo, useState } from 'react';
import { demos, groupDemos } from './demos/registry';

const initialId =
  typeof window !== 'undefined'
    ? new URLSearchParams(window.location.search).get('demo') ?? demos[0].id
    : demos[0].id;

export default function App() {
  const [activeId, setActiveId] = useState(initialId);
  const grouped = useMemo(() => groupDemos(demos), []);
  const active = demos.find((item) => item.id === activeId) ?? demos[0];
  const Active = active.Component;

  function select(id: string) {
    setActiveId(id);
    const url = new URL(window.location.href);
    url.searchParams.set('demo', id);
    window.history.replaceState({}, '', url);
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <h1>React 19 Playground</h1>
        <p className="version">react@19.3 · 面试示例合集</p>
        {grouped.map(([group, items]) => (
          <div className="nav-group" key={group}>
            <h2>{group}</h2>
            {items.map((item) => (
              <button
                key={item.id}
                type="button"
                className={item.id === active.id ? 'active' : undefined}
                onClick={() => select(item.id)}
              >
                {item.title}
              </button>
            ))}
          </div>
        ))}
      </aside>
      <main className="main">
        <Active />
      </main>
    </div>
  );
}
