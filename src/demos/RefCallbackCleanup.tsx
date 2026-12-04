import { useState } from 'react';

export function RefCallbackCleanup() {
  const [show, setShow] = useState(true);
  const [logs, setLogs] = useState<string[]>([]);

  function push(message: string) {
    setLogs((current) => [`${new Date().toLocaleTimeString()} ${message}`, ...current].slice(0, 8));
  }

  return (
    <section className="panel">
      <h2>ref 回调清理函数</h2>
      <p className="lead">
        React 19：ref 回调可以返回 cleanup。节点卸下时调用清理函数，不再把 null 传回同一个回调。
      </p>
      <div className="stack">
        <button type="button" className="primary" onClick={() => setShow((value) => !value)}>
          {show ? '卸载 video' : '挂载 video'}
        </button>
        {show && (
          <video
            controls
            width={320}
            src="https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4"
            ref={(node) => {
              if (!node) return;
              push('ref 挂上，尝试 play()');
              void node.play().catch(() => push('浏览器拦截了自动播放'));
              return () => {
                node.pause();
                push('cleanup：pause()');
              };
            }}
          />
        )}
        <ul className="clean">
          {logs.map((line, index) => (
            <li key={`${index}-${line}`}>{line}</li>
          ))}
        </ul>
      </div>
    </section>
  );
}
