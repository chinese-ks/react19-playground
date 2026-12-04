import { useEffect, useRef, useState } from 'react';

export function StaleClosure() {
  const [count, setCount] = useState(0);
  const [mode, setMode] = useState<'stale' | 'ref' | 'functional'>('stale');
  const countRef = useRef(count);
  countRef.current = count;

  useEffect(() => {
    const id = window.setInterval(() => {
      if (mode === 'stale') {
        // 闭包抓住 effect 创建时的 count（这里是 0），一直 +1 成 1
        setCount(count + 1);
      } else if (mode === 'ref') {
        setCount(countRef.current + 1);
      } else {
        setCount((value) => value + 1);
      }
    }, 1000);
    return () => window.clearInterval(id);
  }, [mode]); // 故意不把 count 放进依赖，演示闭包陷阱

  return (
    <section className="panel">
      <h2>闭包陷阱</h2>
      <p className="lead">
        effect 依赖里漏了 count，定时器回调会一直读到旧值。用函数式更新或 ref 保存最新值。
      </p>
      <div className="stack">
        <p className="card">count = {count}</p>
        <div className="row">
          <button
            type="button"
            className={mode === 'stale' ? 'primary' : undefined}
            onClick={() => {
              setCount(0);
              setMode('stale');
            }}
          >
            错误：读闭包 count
          </button>
          <button
            type="button"
            className={mode === 'ref' ? 'primary' : undefined}
            onClick={() => {
              setCount(0);
              setMode('ref');
            }}
          >
            ref 保存最新值
          </button>
          <button
            type="button"
            className={mode === 'functional' ? 'primary' : undefined}
            onClick={() => {
              setCount(0);
              setMode('functional');
            }}
          >
            函数式 setCount
          </button>
        </div>
      </div>
      <p className="note warn">
        「错误」模式下数字会卡在 1 附近。19.2 的 useEffectEvent 也是解决「要最新值但不想重订阅」的一类问题。
      </p>
    </section>
  );
}
