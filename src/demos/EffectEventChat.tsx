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
        onConnected 不要写进依赖数组，也不要当普通回调传给子组件。
      </p>
    </section>
  );
}
