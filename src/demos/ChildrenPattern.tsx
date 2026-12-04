import { useState, type ReactNode } from 'react';

function SlowList({ query }: { query: string }) {
  const items = [];
  for (let i = 0; i < 3000; i++) {
    if (String(i).includes(query)) items.push(i);
  }
  return (
    <p className="muted">
      慢列表过滤结果数：{items.length}（每次父渲染都会重算）
    </p>
  );
}

function Panel({ title, children }: { title: string; children: ReactNode }) {
  const [open, setOpen] = useState(true);
  return (
    <div className="card stack">
      <div className="row">
        <strong>{title}</strong>
        <button type="button" onClick={() => setOpen((value) => !value)}>
          {open ? '收起' : '展开'}
        </button>
      </div>
      {open ? children : null}
    </div>
  );
}

export function ChildrenPattern() {
  const [query, setQuery] = useState('');

  return (
    <section className="panel">
      <h2>children 模式：隔开重渲染</h2>
      <p className="lead">
        把会变的 state 留在上层，不变的贵重子树通过 children 传入中间层。中间层 setState 时不会重建
        children 元素。
      </p>
      <div className="stack">
        <input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="输入会让 SlowList 重算"
        />
        <Panel title="折叠面板（点展开/收起）">
          <SlowList query={query} />
        </Panel>
      </div>
      <p className="note">
        点「收起/展开」只会让 Panel 自己重渲染；SlowList 是否重渲染取决于 query 有没有变，而不是
        Panel 的 open。对比把 SlowList 写在 Panel 函数体内部：每次 open 变化都会重跑慢计算。
      </p>
    </section>
  );
}
