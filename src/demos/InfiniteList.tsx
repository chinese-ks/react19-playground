import { useEffect, useRef, useState } from 'react';

type Item = { id: number; name: string };
type Page = { items: Item[]; hasMore: boolean };

async function fetchPage(query: string, page: number): Promise<Page> {
  await new Promise((resolve) => setTimeout(resolve, 450));
  const pageSize = 12;
  const start = (page - 1) * pageSize;
  const items = Array.from({ length: pageSize }, (_, i) => {
    const id = start + i + 1;
    return { id, name: query ? `${query} 条目 ${id}` : `条目 ${id}` };
  });
  return { items, hasMore: page < 5 };
}

export function InfiniteList() {
  const [query, setQuery] = useState('');
  const [items, setItems] = useState<Item[]>([]);
  const [page, setPage] = useState(0);
  const [hasMore, setHasMore] = useState(true);
  const [loading, setLoading] = useState(false);
  const sentinelRef = useRef<HTMLDivElement>(null);
  const queryRef = useRef(query);
  queryRef.current = query;

  async function load(nextPage: number, forQuery: string) {
    setLoading(true);
    try {
      const data = await fetchPage(forQuery, nextPage);
      if (queryRef.current !== forQuery) return;
      setItems((current) =>
        nextPage === 1 ? data.items : [...current, ...data.items],
      );
      setPage(nextPage);
      setHasMore(data.hasMore);
    } finally {
      if (queryRef.current === forQuery) setLoading(false);
    }
  }

  useEffect(() => {
    setItems([]);
    setPage(0);
    setHasMore(true);
    void load(1, query);
  }, [query]);

  useEffect(() => {
    const node = sentinelRef.current;
    if (!node || page === 0 || !hasMore || loading) return;

    const observer = new IntersectionObserver((entries) => {
      if (!entries[0]?.isIntersecting) return;
      observer.disconnect();
      void load(page + 1, query);
    });
    observer.observe(node);
    return () => observer.disconnect();
  }, [page, hasMore, query, loading]);

  return (
    <section className="panel">
      <h2>4. 无限滚动</h2>
      <p className="lead">
        哨兵进入视口才请求下一页。筛选条件变化时从第 1 页重拉。
      </p>
      <div className="stack">
        <input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="改关键字会重置列表"
        />
        <div className="list-box" style={{ maxHeight: 360 }}>
          <ul className="clean">
            {items.map((item) => (
              <li key={item.id}>{item.name}</li>
            ))}
          </ul>
          {hasMore && <div ref={sentinelRef} style={{ height: 1 }} />}
          {loading && <p className="muted">加载更多…</p>}
          {!hasMore && <p className="muted">没有更多了</p>}
        </div>
      </div>
    </section>
  );
}
