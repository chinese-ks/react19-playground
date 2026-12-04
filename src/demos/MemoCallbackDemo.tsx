import { memo, useCallback, useRef, useState } from 'react';

const Child = memo(function Child({
  label,
  onClick,
}: {
  label: string;
  onClick: () => void;
}) {
  const renders = useRef(0);
  renders.current += 1;
  return (
    <button type="button" onClick={onClick}>
      {label}（子渲染 {renders.current}）
    </button>
  );
});

export function MemoCallbackDemo() {
  const [count, setCount] = useState(0);
  const [stableClicks, setStableClicks] = useState(0);

  // 每次父渲染都是新函数引用 → memo 子组件仍重渲染
  const unstableHandler = () => setCount((value) => value + 1);

  const stableHandler = useCallback(() => {
    setStableClicks((value) => value + 1);
  }, []);

  return (
    <section className="panel">
      <h2>React.memo + useCallback</h2>
      <p className="lead">
        memo 做浅比较。父组件每次渲染都 new 一个函数，子组件 props 就变了，memo 白写。
      </p>
      <div className="stack">
        <p className="card">
          父 count={count} / 稳定点击={stableClicks}
        </p>
        <button type="button" className="primary" onClick={() => setCount((value) => value + 1)}>
          让父组件重渲染
        </button>
        <div className="row">
          <Child label="不稳定 onClick" onClick={unstableHandler} />
          <Child label="useCallback onClick" onClick={stableHandler} />
        </div>
      </div>
      <p className="note">
        点「让父组件重渲染」时，左边子组件渲染次数会涨，右边因为 onClick 引用稳定通常不涨。
        开了 React Compiler 后，这类手写 memo 往往不再需要。
      </p>
    </section>
  );
}
