import { createContext, useContext, useState, type ReactNode } from 'react';

/** 自定义 Hook：封装「初始值 + 设置」，不渲染 UI。每次调用一份独立 state。 */
function useCounter(initial = 0) {
  const [count, setCount] = useState(initial);
  const inc = () => setCount((value) => value + 1);
  const reset = () => setCount(initial);
  return { count, setCount, inc, reset };
}

function LocalPanel({ name }: { name: string }) {
  const { count, inc, reset } = useCounter(0);
  return (
    <div className="card">
      <strong>{name}</strong>
      <p>count={count}</p>
      <div className="row">
        <button type="button" onClick={inc}>
          +1
        </button>
        <button type="button" onClick={reset}>
          重置
        </button>
      </div>
    </div>
  );
}

type Shared = ReturnType<typeof useCounter>;
const CounterContext = createContext<Shared | null>(null);

function CounterProvider({
  initial,
  children,
}: {
  initial: number;
  children: ReactNode;
}) {
  const counter = useCounter(initial);
  return <CounterContext.Provider value={counter}>{children}</CounterContext.Provider>;
}

function useSharedCounter() {
  const value = useContext(CounterContext);
  if (!value) throw new Error('useSharedCounter 必须在 CounterProvider 内');
  return value;
}

function SharedPanel({ name }: { name: string }) {
  const { count, inc } = useSharedCounter();
  return (
    <div className="card">
      <strong>{name}</strong>
      <p>count={count}</p>
      <button type="button" onClick={inc}>
        +1（大家一起变）
      </button>
    </div>
  );
}

export function CustomHookShare() {
  return (
    <section className="panel">
      <h2>自定义 Hook vs Context vs Redux</h2>
      <p className="lead">
        自定义 Hook 复用的是「怎么管一个值」的逻辑。多处调用 ≠ 多处共用同一份数据。
      </p>

      <div className="stack">
        <h3 style={{ margin: 0, fontSize: '1.05rem' }}>1. 各调一次 useCounter —— 互不影响</h3>
        <div className="row">
          <LocalPanel name="面板 A" />
          <LocalPanel name="面板 B" />
        </div>
        <p className="note">点 A 的 +1，B 不动。Hook 只共享代码，不共享 state。</p>

        <h3 style={{ margin: '12px 0 0', fontSize: '1.05rem' }}>
          2. 同一份 state 放进 Context —— 多处读到同一个
        </h3>
        <CounterProvider initial={10}>
          <div className="row">
            <SharedPanel name="面板 C" />
            <SharedPanel name="面板 D" />
          </div>
        </CounterProvider>
        <p className="note">C、D 读的是 Provider 里那一次 useCounter。点一边，两边一起变。</p>
      </div>

      <div className="interview-block">
        <h3>一个简单的自定义 Hook</h3>
        <pre>
          <code>{`function useCounter(initial = 0) {
  const [count, setCount] = useState(initial);
  const inc = () => setCount((c) => c + 1);
  const reset = () => setCount(initial);
  return { count, setCount, inc, reset };
}

// 组件里
const { count, inc } = useCounter(0);`}</code>
        </pre>
        <ul>
          <li>
            名字以 <code>use</code> 开头，里面才能调别的 Hook
          </li>
          <li>封装有状态的逻辑，不封装 JSX</li>
          <li>
            <strong>每次调用 = 新的 state</strong>。A、B 各调一次，就是两份 count
          </li>
        </ul>

        <h4>「很多地方都在用这个 Hook」≠ 全局状态</h4>
        <p>
          很多人会把 <code>useCounter</code> 到处 import，以为就有了一份全局变量。实际上每个组件实例各自
          <code>useState</code>，初始值也各自从 <code>initial</code> 起算，改 A 不会改 B。
        </p>
        <p>
          要「很多地方读写同一份」：把 <strong>一次</strong> Hook 调用抬到公共父组件，再用 props
          或 Context 往下传。Redux 则是组件树外面再放一个 store。
        </p>

        <h4>三者区别</h4>
        <table>
          <thead>
            <tr>
              <th></th>
              <th>自定义 Hook</th>
              <th>Context</th>
              <th>Redux（或 Zustand）</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>解决什么</td>
              <td>复用逻辑</td>
              <td>在组件树里共享一份数据，少层层传 props</td>
              <td>应用级单一数据源，可在 React 外读写</td>
            </tr>
            <tr>
              <td>数据在哪</td>
              <td>调用它的那个组件实例里</td>
              <td>最近的 Provider 那一次 state</td>
              <td>store，订阅的组件才更新</td>
            </tr>
            <tr>
              <td>多处使用</td>
              <td>默认各管各的</td>
              <td>同一 Provider 下是同一份</td>
              <td>全局同一份</td>
            </tr>
            <tr>
              <td>更新谁重渲染</td>
              <td>只有用了这份 state 的组件</td>
              <td>该 Context 的所有消费者（常要拆 Context）</td>
              <td>selector 命中的组件（可细粒度）</td>
            </tr>
            <tr>
              <td>适合</td>
              <td>开关、表单字段、本地请求封装</td>
              <td>主题、当前用户、语言，少变、树内共享</td>
              <td>跨页面、多模块、要中间件/时间旅行的状态</td>
            </tr>
          </tbody>
        </table>

        <h4>怎么选（18 项目也一样）</h4>
        <ol>
          <li>只是几个组件写法重复 → 自定义 Hook，状态仍各归各</li>
          <li>父子或近邻要同一份 → 状态抬到父组件，props 传下去</li>
          <li>跨很多层、又不想层层传 → Context（+ 自定义 Hook 读 Context，像本页 useSharedCounter）</li>
          <li>很多页面、更新很勤、要在组件外 dispatch → Redux / Zustand；服务端数据优先 Query，不要塞进 Redux</li>
        </ol>
        <p>
          口诀：<strong>Hook 共享代码，Context 共享树内一份数据，Redux 共享应用级 store。</strong>
          「封装了 set 和初始值」只说明 API 好用，不说明数据是全局的。
        </p>
      </div>
    </section>
  );
}
