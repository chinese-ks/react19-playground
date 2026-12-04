import { useRef, type ComponentProps } from 'react';

// React 19：ref 是普通 prop，函数组件不用 forwardRef
function TextInput({ ref, ...props }: ComponentProps<'input'>) {
  return <input ref={ref} {...props} />;
}

export function RefAsProp() {
  const inputRef = useRef<HTMLInputElement>(null);

  return (
    <section className="panel">
      <h2>ref 作为普通 prop（你之前卡住的点）</h2>
      <p className="lead">
        React 18 里函数组件收不到 ref，必须 forwardRef。React 19 可以直接声明 ref 参数。
      </p>
      <div className="stack">
        <div className="row">
          <TextInput ref={inputRef} defaultValue="可聚焦" />
          <button
            type="button"
            className="primary"
            onClick={() => inputRef.current?.focus()}
          >
            聚焦
          </button>
        </div>
        <button
          type="button"
          onClick={() => {
            console.log('inputRef.current =', inputRef.current);
          }}
        >
          在控制台打印 ref.current
        </button>
      </div>
      <p className="note">
        若仍是 null，先确认 package.json 里 react / react-dom 是 19.x，并重启 dev server。
      </p>
    </section>
  );
}
