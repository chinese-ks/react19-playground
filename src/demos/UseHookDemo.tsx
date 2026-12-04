import { Suspense, createContext, use, useState } from 'react';

const ThemeContext = createContext('light');

function Message({ textPromise }: { textPromise: Promise<string> }) {
  const text = use(textPromise);
  return <p className="card">{text}</p>;
}

function ThemeLabel({ show }: { show: boolean }) {
  if (!show) return null;
  const theme = use(ThemeContext);
  return <p>当前主题：{theme}</p>;
}

export function UseHookDemo() {
  const [show, setShow] = useState(true);
  const [textPromise] = useState(
    () =>
      new Promise<string>((resolve) => {
        setTimeout(() => resolve('来自 Promise 的消息'), 800);
      }),
  );

  return (
    <section className="panel">
      <h2>use()：读 Promise / Context，可条件调用</h2>
      <p className="lead">
        Promise 要稳定（通常来自 props 或 useState 初始化）。渲染时现造 Promise 会反复挂起。
      </p>
      <div className="stack">
        <ThemeContext value="dark">
          <Suspense fallback={<p className="muted">消息加载中…</p>}>
            <Message textPromise={textPromise} />
          </Suspense>
          <label className="row">
            <input
              type="checkbox"
              checked={show}
              onChange={(event) => setShow(event.target.checked)}
            />
            条件调用 use(ThemeContext)
          </label>
          <ThemeLabel show={show} />
        </ThemeContext>
      </div>
      <p className="note">
        React 19 可写 {`<ThemeContext value="dark">`}，不必再写 {`ThemeContext.Provider`}。
      </p>
    </section>
  );
}
