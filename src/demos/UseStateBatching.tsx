import { useState } from 'react';

export function UseStateBatching() {
  const [count, setCount] = useState(0);
  const [log, setLog] = useState('还没点过');

  function brokenAdd3() {
    setCount(count + 1);
    setCount(count + 1);
    setCount(count + 1);
    setLog(`快照写法：三次都读到同一次渲染的 count=${count}，所以只 +1`);
  }

  function fixedAdd3() {
    setCount((c) => c + 1);
    setCount((c) => c + 1);
    setCount((c) => c + 1);
    setLog('函数式更新：每次基于上一次排队结果，+3');
  }

  function batchInTimeout() {
    setTimeout(() => {
      setCount((c) => c + 1);
      setCount((c) => c + 1);
      setLog('React 18+：setTimeout 里也会自动批处理，只渲染一次');
    }, 0);
  }

  return (
    <section className="panel">
      <h2>useState：快照、函数式更新、自动批处理</h2>
      <p className="lead">
        每次渲染里的 state 是快照。依赖「上一次结果」时用 updater。18+ 所有来源都批处理。
      </p>
      <div className="stack">
        <p className="card">count = {count}</p>
        <div className="row">
          <button type="button" onClick={brokenAdd3}>
            错误：setCount(count + 1) × 3
          </button>
          <button type="button" className="primary" onClick={fixedAdd3}>
            正确：setCount(c =&gt; c + 1) × 3
          </button>
          <button type="button" onClick={batchInTimeout}>
            setTimeout 里连设两次
          </button>
          <button type="button" onClick={() => setCount(0)}>
            重置
          </button>
        </div>
        <p className="muted">{log}</p>
      </div>
    </section>
  );
}
