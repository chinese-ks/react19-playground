import { useRef, useState } from 'react';

export function UseRefVsState() {
  const [renderCount, setRenderCount] = useState(0);
  const clickRef = useRef(0);
  const [clickState, setClickState] = useState(0);

  return (
    <section className="panel">
      <h2>useRef vs useState</h2>
      <p className="lead">
        ref 改了不触发渲染；state 改了会渲染。定时器 id、最新值、DOM 节点常用 ref。
      </p>
      <div className="stack">
        <p className="card">组件渲染次数（靠 state 强制刷新）：{renderCount}</p>
        <div className="row">
          <button
            type="button"
            onClick={() => {
              clickRef.current += 1;
            }}
          >
            ref +1（不重渲染）
          </button>
          <button
            type="button"
            className="primary"
            onClick={() => setClickState((value) => value + 1)}
          >
            state +1（会重渲染）
          </button>
          <button type="button" onClick={() => setRenderCount((value) => value + 1)}>
            强制重渲染，读取 ref
          </button>
        </div>
        <p>
          ref.current = {clickRef.current}；state = {clickState}
        </p>
      </div>
      <p className="note">
        点「ref +1」时页面数字不变；再点「强制重渲染」才会把最新的 ref.current 画出来。
      </p>
    </section>
  );
}
