import { useEffect, useRef, useState } from 'react';

export function SetTimeoutDemo() {
  const [loopLogs, setLoopLogs] = useState<string[]>([]);
  const [tick, setTick] = useState(0);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    };
  }, []);

  function runVarLoopTrap() {
    const logs: string[] = [];
    let done = 0;
    for (var i = 0; i < 3; i++) {
      setTimeout(() => {
        logs.push(`var 循环: i = ${i}`);
        done += 1;
        if (done === 3) setLoopLogs([...logs]);
      }, 0);
    }
  }

  function runLetLoop() {
    const logs: string[] = [];
    let done = 0;
    for (let i = 0; i < 3; i++) {
      setTimeout(() => {
        logs.push(`let 循环: i = ${i}`);
        done += 1;
        if (done === 3) setLoopLogs([...logs]);
      }, 0);
    }
  }

  function startRecursiveTimeout() {
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    setTick(0);
    const step = (n: number) => {
      setTick(n);
      timerRef.current = window.setTimeout(() => step(n + 1), 500);
    };
    step(1);
  }

  function stopRecursiveTimeout() {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }

  return (
    <section className="panel">
      <h2>setTimeout</h2>
      <p className="lead">
        延迟到宏任务队列；<code>0</code> 也不是「立刻」。循环 + 闭包、清理定时器是高频考点。
      </p>

      <div className="stack">
        <div className="row">
          <button
            type="button"
            className="primary"
            onClick={() => {
              setLoopLogs([]);
              runVarLoopTrap();
            }}
          >
            var + setTimeout 循环
          </button>
          <button
            type="button"
            onClick={() => {
              setLoopLogs([]);
              runLetLoop();
            }}
          >
            let + setTimeout 循环
          </button>
        </div>
        <ul className="clean">
          {loopLogs.map((line, index) => (
            <li key={`${index}-${line}`}>{line}</li>
          ))}
        </ul>

        <div className="row">
          <button type="button" className="primary" onClick={startRecursiveTimeout}>
            递归 setTimeout 计时
          </button>
          <button type="button" onClick={stopRecursiveTimeout}>
            clearTimeout 停止
          </button>
          <span className="card">tick = {tick}</span>
        </div>
      </div>

      <div className="interview-block">
        <h3>面试要点</h3>
        <ul>
          <li>
            <code>setTimeout(fn, 0)</code>：尽快放入宏任务队列，等当前同步 + 微任务跑完才执行。
          </li>
          <li>
            <code>var</code> 循环：三个回调共享同一个 <code>i</code>，输出常是 3,3,3；
            <code>let</code> 每次循环新绑定，输出 0,1,2。
          </li>
          <li>
            递归 <code>setTimeout</code> 比 <code>setInterval</code> 好控：上一次跑完再预约下一次，避免重叠；卸载或停止时
            <code>clearTimeout</code>。
          </li>
          <li>
            和 <code>requestAnimationFrame</code>：跟屏幕刷新、动画用 rAF；延迟逻辑 / 轮询用
            timeout。
          </li>
          <li>
            React：Effect 里开的 timeout 必须在 cleanup 里清掉（对照左侧 useEffect 演示）。
          </li>
        </ul>
      </div>
    </section>
  );
}
