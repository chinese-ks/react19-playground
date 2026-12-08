import { useEffect, useEffectEvent, useState } from 'react';

function createConnection(roomId: string) {
  let timer: number | undefined;
  return {
    connect(onConnected: () => void) {
      timer = window.setTimeout(onConnected, 400);
    },
    disconnect() {
      if (timer !== undefined) window.clearTimeout(timer);
    },
    roomId,
  };
}

export function EffectEventChat() {
  const [roomId, setRoomId] = useState('general');
  const [theme, setTheme] = useState('light');
  const [logs, setLogs] = useState<string[]>([]);

  const onConnected = useEffectEvent(() => {
    setLogs((current) => [
      `${new Date().toLocaleTimeString()} 已连接房间 ${roomId}，主题 ${theme}`,
      ...current,
    ].slice(0, 8));
  });

  useEffect(() => {
    const connection = createConnection(roomId);
    connection.connect(() => onConnected());
    setLogs((current) => [
      `${new Date().toLocaleTimeString()} 开始连接 ${roomId}`,
      ...current,
    ].slice(0, 8));
    return () => connection.disconnect();
  }, [roomId]);

  return (
    <section className="panel">
      <h2>useEffectEvent：读最新值，但不重连</h2>
      <p className="lead">
        切换主题不会重连；切换房间才会。通知文案始终用最新 theme。
      </p>
      <div className="stack">
        <div className="row">
          <label>
            房间{' '}
            <select value={roomId} onChange={(event) => setRoomId(event.target.value)}>
              <option value="general">general</option>
              <option value="react">react</option>
              <option value="random">random</option>
            </select>
          </label>
          <label>
            主题{' '}
            <select value={theme} onChange={(event) => setTheme(event.target.value)}>
              <option value="light">light</option>
              <option value="dark">dark</option>
            </select>
          </label>
        </div>
        <ul className="clean">
          {logs.map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ul>
      </div>
      <p className="note">
        先改主题再切房间：连接日志里的 theme 应是你刚选的那个。只改主题时不应出现「开始连接」。
      </p>

      <div className="interview-block">
        <h3>useEffectEvent 是什么？</h3>
        <p>
          React 19.2 的 Hook：专门给 Effect「顺带要用、但<strong>不该触发 Effect 重跑</strong>」的逻辑。
          官方叫它 <strong>Effect Event</strong>——事件处理函数的 Effect 版。
        </p>
        <p>
          <strong>一句话：</strong>
          调用时永远读到最新 props/state，但<strong>规定不要写进 Effect 的 deps</strong>，所以不会因为这些值变了就重订阅 / 重请求。
        </p>

        <h4>它解决什么痛？</h4>
        <pre>
          <code>{`// 痛点：Effect 既要「roomId 变才重连」，回调里又要最新 theme
useEffect(() => {
  const sub = connect(roomId, () => {
    notify(theme); // 想要最新 theme
  });
  return () => sub.close();
}, [roomId, theme]); // 把 theme 加进去 → 换主题也断连重连 ❌
// 不把 theme 加进去 → eslint 报；且闭包可能是旧 theme ❌`}</code>
        </pre>
        <p>
          老办法用 <code>themeRef.current = theme</code> 曲线救国；
          <code>useEffectEvent</code> 把这种「读最新、不触发重跑」收成正式 API。
        </p>

        <h4>怎么用（对照本页）</h4>
        <pre>
          <code>{`const onConnected = useEffectEvent(() => {
  // 这里读到的 roomId / theme 永远是最新的
  notify(\`连上 \${roomId}，主题 \${theme}\`);
});

useEffect(() => {
  const connection = createConnection(roomId);
  connection.connect(() => onConnected());
  return () => connection.disconnect();
}, [roomId]); // ✅ 只跟 roomId；onConnected 故意不进 deps`}</code>
        </pre>
        <ul>
          <li>
            改 <strong>theme</strong> → 不重连；下次连上时文案仍是新主题
          </li>
          <li>
            改 <strong>roomId</strong> → 才会 disconnect + 再 connect
          </li>
        </ul>

        <h4>和 useCallback 差在哪？</h4>
        <table>
          <thead>
            <tr>
              <th></th>
              <th>useCallback</th>
              <th>useEffectEvent</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>目的</td>
              <td>稳住函数引用，常<strong>放进</strong> deps</td>
              <td>读最新值，<strong>故意不进</strong> deps</td>
            </tr>
            <tr>
              <td>deps 变了</td>
              <td>返回新函数 → 可能让 Effect 重跑</td>
              <td>不影响「何时重跑」</td>
            </tr>
            <tr>
              <td>典型场景</td>
              <td>传给 memo 子；Effect 该跟着 fn 变</td>
              <td>订阅/定时器/请求里的通知、埋点、顺带逻辑</td>
            </tr>
          </tbody>
        </table>

        <h4>注意事项</h4>
        <ul>
          <li>
            <strong>只在 Effect 里调用</strong>（或由 Effect 注册出去的外部回调里调用）。不要当普通
            onClick 传给子组件，也不要在渲染期调用。
          </li>
          <li>
            <strong>不要写进依赖数组。</strong>
            它的存在就是为了从「何时同步外部」里拆出去。
          </li>
          <li>
            <strong>不能替代真正的依赖。</strong>
            <code>roomId</code> 变了要重连，该进 deps 的还是得进；Event 只装「顺带读最新」的那部分。
          </li>
        </ul>

        <h4>React 18 项目怎么写？（没有 useEffectEvent）</h4>
        <p>
          概念一样，用 <strong>ref 保存最新值</strong> 即可——这是 18 里最常见的等价套路，面试也认。
        </p>
        <pre>
          <code>{`// React 18：用 ref 模拟 useEffectEvent
function Chat({ roomId, theme }) {
  const themeRef = useRef(theme);
  themeRef.current = theme; // 每次渲染同步最新值

  useEffect(() => {
    const sub = connect(roomId, () => {
      notify(themeRef.current); // 读最新，但不把 theme 放进 deps
    });
    return () => sub.close();
  }, [roomId]); // 仍然只跟 roomId
}`}</code>
        </pre>
        <p>
          也可把「整段回调」放进 ref（有的团队封装成 <code>useEvent</code> /{' '}
          <code>useEffectEvent</code> polyfill）。升级到 19.2 后再换成官方 API，语义不变。
        </p>

        <h4>面试怎么说（20 秒）</h4>
        <p>
          useEffectEvent 用来声明 Effect 里的「事件」：调用时总是最新闭包，但不参与依赖比较，避免把
          theme 这类值加进 deps 导致无谓重订阅。和 useCallback 相反——一个常进 deps 稳住引用，一个故意不进
          deps 只负责读新值。18 项目用 ref 存最新值实现同一模式。
        </p>
      </div>
    </section>
  );
}
