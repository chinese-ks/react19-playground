import { useEffect, useLayoutEffect, useRef, useState } from 'react';

export function UseLayoutEffectDemo() {
  const [mode, setMode] = useState<'effect' | 'layout'>('effect');
  const boxRef = useRef<HTMLDivElement>(null);
  const [height, setHeight] = useState(40);

  useEffect(() => {
    if (mode !== 'effect' || !boxRef.current) return;
    // 绘制后才量，用户可能先看到 40px 再跳到真实高度
    const id = requestAnimationFrame(() => {
      if (boxRef.current) setHeight(boxRef.current.scrollHeight);
    });
    return () => cancelAnimationFrame(id);
  }, [mode]);

  useLayoutEffect(() => {
    if (mode !== 'layout' || !boxRef.current) return;
    // 绘制前同步量完，避免闪烁
    setHeight(boxRef.current.scrollHeight);
  }, [mode]);

  return (
    <section className="panel">
      <h2>useLayoutEffect vs useEffect</h2>
      <p className="lead">
        layout 在浏览器绘制前同步执行，适合量 DOM、避免闪一下。多数副作用仍用 useEffect。
      </p>
      <div className="stack">
        <div className="row">
          <button
            type="button"
            className={mode === 'effect' ? 'primary' : undefined}
            onClick={() => {
              setHeight(40);
              setMode('effect');
            }}
          >
            useEffect 测量
          </button>
          <button
            type="button"
            className={mode === 'layout' ? 'primary' : undefined}
            onClick={() => {
              setHeight(40);
              setMode('layout');
            }}
          >
            useLayoutEffect 测量
          </button>
        </div>
        <div
          style={{
            height,
            overflow: 'hidden',
            border: '1px solid #d1d5db',
            borderRadius: 8,
            transition: mode === 'effect' ? 'height 0.2s' : undefined,
            padding: 12,
          }}
        >
          <div ref={boxRef}>
            这段文字比较长，用来演示测量真实内容高度。当前模式：{mode}。
            多换几行：React 会先按 height={height} 布局。useEffect 测量发生在 paint 之后，
            所以有时会先看到矮盒子再撑开；useLayoutEffect 在 paint 前就改好了。
          </div>
        </div>
        <p className="muted">当前 height state = {height}px</p>
      </div>
    </section>
  );
}
