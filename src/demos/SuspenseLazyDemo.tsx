import { Suspense, lazy, useState } from 'react';

const LazyPanel = lazy(async () => {
  await new Promise((resolve) => setTimeout(resolve, 800));
  return import('./LazyPanel');
});

export function SuspenseLazyDemo() {
  const [show, setShow] = useState(false);

  return (
    <section className="panel">
      <h2>Suspense + lazy 代码分割</h2>
      <p className="lead">
        lazy 组件在加载完成前会挂起，最近的 Suspense 显示 fallback。这和数据 Suspense 是同一套模型。
      </p>
      <div className="stack">
        <button type="button" className="primary" onClick={() => setShow((value) => !value)}>
          {show ? '卸载' : '加载'} lazy 组件
        </button>
        {show && (
          <Suspense fallback={<p className="muted">分包加载中…</p>}>
            <LazyPanel />
          </Suspense>
        )}
      </div>
    </section>
  );
}
