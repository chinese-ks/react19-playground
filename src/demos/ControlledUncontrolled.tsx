import { useRef, useState } from 'react';

export function ControlledUncontrolled() {
  const [name, setName] = useState('');
  const uncontrolledRef = useRef<HTMLInputElement>(null);
  const [readout, setReadout] = useState('');

  return (
    <section className="panel">
      <h2>受控 vs 非受控</h2>
      <p className="lead">
        受控：value + onChange，React 是唯一数据源。非受控：defaultValue + ref，需要时才读 DOM。
      </p>
      <div className="stack">
        <label className="stack">
          <span>受控输入</span>
          <input value={name} onChange={(event) => setName(event.target.value)} />
          <span className="muted">state：{name || '（空）'}</span>
        </label>
        <label className="stack">
          <span>非受控输入</span>
          <input ref={uncontrolledRef} defaultValue="初始值" />
        </label>
        <button
          type="button"
          className="primary"
          onClick={() => setReadout(uncontrolledRef.current?.value ?? '')}
        >
          读取非受控当前值
        </button>
        <p className="card">读到的非受控值：{readout || '（还没读）'}</p>
      </div>
      <p className="note">
        表单要即时校验、联动时用受控；文件输入、简单表单一次性提交可用非受控。
      </p>
    </section>
  );
}
