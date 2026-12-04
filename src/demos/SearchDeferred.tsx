import { useDeferredValue, useMemo, useState } from 'react';

const items = Array.from({ length: 8000 }, (_, i) => ({
  id: i,
  name: `商品 ${i}`,
}));

export function SearchDeferred() {
  const [query, setQuery] = useState('');
  const deferredQuery = useDeferredValue(query);

  const filtered = useMemo(() => {
    const q = deferredQuery.trim();
    if (!q) return items.slice(0, 40);
    // 故意做重计算，方便看出 deferred 的效果
    const result: typeof items = [];
    for (let i = 0; i < items.length; i++) {
      if (items[i].name.includes(q)) result.push(items[i]);
    }
    return result.slice(0, 40);
  }, [deferredQuery]);

  return (
    <section className="panel">
      <h2>1. useDeferredValue：输入跟手，列表慢一拍</h2>
      <p className="lead">
        输入框立刻更新；列表用的是 deferred 值。在慢机器上更容易看出「列表更新中」。
      </p>
      <div className="stack">
        <input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="输入数字，例如 12"
        />
        <p className={query === deferredQuery ? 'muted' : ''}>
          {query === deferredQuery ? '列表已跟上' : '列表更新中…'}
        </p>
        <div className="list-box">
          <ul className="clean">
            {filtered.map((item) => (
              <li key={item.id}>{item.name}</li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
