import { forwardRef, useRef, type ComponentProps } from 'react';

// React 18 写法：函数组件要收 ref 必须 forwardRef
const TextInput18 = forwardRef<HTMLInputElement, ComponentProps<'input'>>(
  function TextInput18(props, ref) {
    return <input ref={ref} {...props} />;
  },
);

export function ForwardRef18Style() {
  const inputRef = useRef<HTMLInputElement>(null);

  return (
    <section className="panel">
      <h2>React 18：forwardRef 收 ref</h2>
      <p className="lead">
        对比「ref 作为普通 prop」那一页。你本地若是 18.3，必须用这种写法，否则 ref.current 一直是
        null。
      </p>
      <div className="stack">
        <div className="row">
          <TextInput18 ref={inputRef} defaultValue="18 写法也可聚焦" />
          <button
            type="button"
            className="primary"
            onClick={() => inputRef.current?.focus()}
          >
            聚焦
          </button>
        </div>
      </div>
      <p className="note">
        React 19 仍兼容 forwardRef，但新代码可以直接把 ref 当普通 prop。
      </p>
    </section>
  );
}
