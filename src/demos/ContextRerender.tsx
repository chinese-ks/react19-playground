import {
  createContext,
  useContext,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';

type Theme = { mode: string; primary: string };

const ThemeContext = createContext<Theme>({ mode: 'light', primary: '#2563eb' });
const CountContext = createContext(0);

function useRenderCount() {
  const ref = useRef(0);
  ref.current += 1;
  return ref.current;
}

function ThemeLabel() {
  const theme = useContext(ThemeContext);
  const renders = useRenderCount();
  return (
    <p className="card">
      主题消费者：{theme.mode} / {theme.primary}（渲染 {renders}）
    </p>
  );
}

function CountLabel() {
  const count = useContext(CountContext);
  const renders = useRenderCount();
  return (
    <p className="card">
      计数消费者：{count}（渲染 {renders}）
    </p>
  );
}

function Providers({ children }: { children: ReactNode }) {
  const [mode, setMode] = useState('light');
  const [count, setCount] = useState(0);

  // 拆开两个 Context：改 count 不会逼 ThemeLabel 重渲染
  const theme = useMemo(
    () => ({ mode, primary: mode === 'light' ? '#2563eb' : '#93c5fd' }),
    [mode],
  );

  return (
    <ThemeContext value={theme}>
      <CountContext value={count}>
        <div className="stack">
          <div className="row">
            <button
              type="button"
              onClick={() => setMode((value) => (value === 'light' ? 'dark' : 'light'))}
            >
              切换主题
            </button>
            <button type="button" className="primary" onClick={() => setCount((value) => value + 1)}>
              count +1
            </button>
          </div>
          {children}
        </div>
      </CountContext>
    </ThemeContext>
  );
}

export function ContextRerender() {
  return (
    <section className="panel">
      <h2>Context：谁会重渲染</h2>
      <p className="lead">
        Context value 引用变了，所有消费者都重渲染。常变和少变的值拆成两个 Context。
      </p>
      <Providers>
        <ThemeLabel />
        <CountLabel />
      </Providers>
      <p className="note">
        点 count +1 时，只有计数消费者渲染次数上涨。主题消费者不应跟着涨。
      </p>
    </section>
  );
}
