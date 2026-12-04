import { useCallback, useState } from 'react';
import { useFetch } from './useFetch';

type User = { id: number; name: string };

async function mockFetchUser(url: string, signal: AbortSignal): Promise<User> {
  const id = Number(new URL(url, 'https://example.com').searchParams.get('id') ?? '1');
  await new Promise<void>((resolve, reject) => {
    const timer = setTimeout(resolve, 600 + id * 80);
    signal.addEventListener('abort', () => {
      clearTimeout(timer);
      reject(new DOMException('Aborted', 'AbortError'));
    });
  });
  return { id, name: `用户 ${id}` };
}

export function UseFetchDemo() {
  const [id, setId] = useState(1);
  const fetcher = useCallback(mockFetchUser, []);
  const { data, error, loading } = useFetch(`/api/users?id=${id}`, fetcher);

  return (
    <section className="panel">
      <h2>2. useFetch：AbortController 处理竞态</h2>
      <p className="lead">
        快速连点「下一个」时，旧请求会被 abort，最终只显示最后一次 id 的结果。
      </p>
      <div className="stack">
        <div className="row">
          <button type="button" onClick={() => setId((value) => Math.max(1, value - 1))}>
            上一个
          </button>
          <button type="button" className="primary" onClick={() => setId((value) => value + 1)}>
            下一个
          </button>
          <span>当前请求 id = {id}</span>
        </div>
        {loading && <p className="muted">加载中…</p>}
        {error && <p className="error">{error.message}</p>}
        {data && !loading && (
          <div className="card">
            结果：{data.name}（id={data.id}）
          </div>
        )}
      </div>
    </section>
  );
}
