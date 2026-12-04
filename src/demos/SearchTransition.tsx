import { useMemo, useState, useTransition } from 'react';

const items = Array.from({ length: 8000 }, (_, i) => ({
  id: i,
  name: `商品 ${i}`,
}));

export function SearchTransition() {
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('');
  const [isPending, startTransition] = useTransition();

  function onChange(value: string) {
    setQuery(value);
    startTransition(() => setFilter(value));
  }

  const filtered = useMemo(() => {
    const q = filter.trim();
    if (!q) return items.slice(0, 40);
    const result: typeof items = [];
    for (let i = 0; i < items.length; i++) {
      if (items[i].name.includes(q)) result.push(items[i]);
    }
    return result.slice(0, 40);
  }, [filter]);

  return (
    <section className="panel">
      <h2>1b. useTransition：自己触发的慢更新</h2>
      <p className="lead">
        输入是紧急更新；筛选 state 放进 startTransition。isPending 用来画「更新中」。
      </p>
      <div className="stack">
        <input
          value={query}
          onChange={(event) => onChange(event.target.value)}
          placeholder="输入数字，例如 12"
        />
        <ul className="clean list-box" style={{ opacity: isPending ? 0.55 : 1 }}>
          {filtered.map((item) => (
            <li key={item.id}>{item.name}</li>
          ))}
        </ul>
        {isPending && <p className="muted">过渡更新进行中…</p>}
      </div>
    </section>
  );
}
