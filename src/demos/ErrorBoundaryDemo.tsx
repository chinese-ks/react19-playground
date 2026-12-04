import { Component, useState, type ErrorInfo, type ReactNode } from 'react';

type BoundaryProps = { children: ReactNode; onReset: () => void };
type BoundaryState = { error: Error | null };

class ErrorBoundary extends Component<BoundaryProps, BoundaryState> {
  state: BoundaryState = { error: null };

  static getDerivedStateFromError(error: Error) {
    return { error };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('ErrorBoundary caught', error, info.componentStack);
  }

  render() {
    if (this.state.error) {
      return (
        <div className="card">
          <p className="error">子树崩了：{this.state.error.message}</p>
          <button
            type="button"
            className="primary"
            onClick={() => {
              this.setState({ error: null });
              this.props.onReset();
            }}
          >
            重置
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

function Boom({ blow }: { blow: boolean }) {
  if (blow) throw new Error('故意抛错演示 Error Boundary');
  return <p className="card">子组件正常</p>;
}

export function ErrorBoundaryDemo() {
  const [blow, setBlow] = useState(false);
  const [nonce, setNonce] = useState(0);

  return (
    <section className="panel">
      <h2>Error Boundary（仍需 class）</h2>
      <p className="lead">
        捕获子树渲染期错误并展示降级 UI。事件处理器、异步、边界自身错误抓不到。
        目前没有正式的函数组件等价 API。
      </p>
      <div className="stack">
        <button type="button" className="primary" onClick={() => setBlow(true)}>
          触发渲染错误
        </button>
        <ErrorBoundary
          onReset={() => {
            setBlow(false);
            setNonce((value) => value + 1);
          }}
        >
          <Boom key={nonce} blow={blow} />
        </ErrorBoundary>
      </div>
    </section>
  );
}
