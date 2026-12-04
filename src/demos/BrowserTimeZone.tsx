import { Suspense, use } from 'react';
import { browser } from 'react-dom';

function TimeZone() {
  use(browser());
  const timeZone = new Intl.DateTimeFormat().resolvedOptions().timeZone;
  return <p className="card">本机时区：{timeZone}</p>;
}

export function BrowserTimeZone() {
  return (
    <section className="panel">
      <h2>8. use(browser())：退出服务端渲染</h2>
      <p className="lead">
        React 19.3。服务端会停在最近的 Suspense fallback；客户端 hydrate 后继续渲染。
        这个 Vite 演示是纯 CSR，所以不会看到服务端 fallback，但 API 写法就是这样。
      </p>
      <Suspense fallback={<p className="muted">正在读取本机时区…</p>}>
        <TimeZone />
      </Suspense>
      <p className="note warn">
        不要在 render 里直接读 window / localStorage / Date.now() 去画首屏，否则 SSR/hydrate
        容易不一致。浏览器专属内容用 browser() 或挂载后再 setState。
      </p>
    </section>
  );
}
