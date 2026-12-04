import { useCallback, useEffect, useState } from 'react';
import { useFetch } from './useFetch';

function useDebouncedValue<T>(value: T, delay: number) {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const id = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(id);
  }, [value, delay]);

  return debounced;
}

type Item = { id: number; name: string };

async function mockSearch(url: string, signal: AbortSignal): Promise<Item[]> {
  const q = new URL(url, 'https://example.com').searchParams.get('q') ?? '';
  await new Promise<void>((resolve, reject) => {
    const timer = setTimeout(resolve, 400);
    signal.addEventListener('abort', () => {
      clearTimeout(timer);
      reject(new DOMException('Aborted', 'AbortError'));
    });
  });
  if (!q) return [];
  return Array.from({ length: 8 }, (_, i) => ({
    id: i,
    name: `搜索结果 ${q} #${i + 1}`,
  }));
}

export function DebouncedSearch() {
  const [query, setQuery] = useState('');
  const debouncedQuery = useDebouncedValue(query, 300);
  const fetcher = useCallback(mockSearch, []);
  const { data, loading } = useFetch(
    `/api/search?q=${encodeURIComponent(debouncedQuery)}`,
    fetcher,
  );

  return (
    <section className="panel">
      <h2>3. 防抖输入</h2>
      <p className="lead">
        输入框绑原始值，请求绑 300ms 防抖后的值。停下来才发请求。
      </p>
      <div className="stack">
        <input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="连续打字，看请求时机"
        />
        <p className="muted">
          原始值：{query || '（空）'} / 防抖值：{debouncedQuery || '（空）'}
        </p>
        {loading ? (
          <p className="muted">请求中…</p>
        ) : (
          <ul className="clean">
            {(data ?? []).map((item) => (
              <li key={item.id}>{item.name}</li>
            ))}
          </ul>
        )}
      </div>
      <p className="note">
        防抖减少请求次数；useDeferredValue 保证输入跟手。两者可以叠加。
      </p>
    </section>
  );
}
