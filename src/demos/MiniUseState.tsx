import { useState } from 'react';

type Snapshot = { signedIn: boolean; name: string; states: unknown[] };

function runBrokenProfileDemo(): Snapshot[] {
  const states: unknown[] = [];
  let cursor = 0;

  function useStateLike(initial: unknown) {
    const index = cursor++;
    if (!(index in states)) {
      states[index] = typeof initial === 'function' ? (initial as () => unknown)() : initial;
    }
    return [states[index]] as const;
  }

  function Profile(signedIn: boolean) {
    if (signedIn) useStateLike('token');
    const [name] = useStateLike('Ada');
    return String(name);
  }

  function renderProfile(signedIn: boolean): Snapshot {
    cursor = 0;
    const name = Profile(signedIn);
    return { signedIn, name, states: [...states] };
  }

  return [renderProfile(true), renderProfile(false)];
}

export function MiniUseState() {
  const [logs, setLogs] = useState<Snapshot[]>([]);

  return (
    <section className="panel">
      <h2>6. 迷你 useState：说明 Hooks 为什么不能条件调用</h2>
      <p className="lead">
        不是 React 源码，只保留「按调用序号存状态」。点按钮看条件调用如何把槽位错开。
      </p>
      <div className="stack">
        <button
          type="button"
          className="primary"
          onClick={() => setLogs(runBrokenProfileDemo())}
        >
          运行错误示例
        </button>
        {logs.map((item, index) => (
          <pre key={index} className="card" style={{ margin: 0, overflow: 'auto' }}>
            {JSON.stringify(item, null, 2)}
          </pre>
        ))}
      </div>
      <p className="note warn">
        第一次 signedIn=true 时 name 读的是 states[1]=Ada；第二次 signedIn=false 只调用了一次
        useState，读到 states[0]=token，名字就错了。
      </p>
    </section>
  );
}
