import { Activity, useEffect, useState } from 'react';

function DraftForm() {
  const [text, setText] = useState('');
  const [ticks, setTicks] = useState(0);

  useEffect(() => {
    const id = setInterval(() => setTicks((value) => value + 1), 1000);
    return () => clearInterval(id);
  }, []);

  return (
    <div className="stack">
      <textarea
        value={text}
        onChange={(event) => setText(event.target.value)}
        rows={4}
        placeholder="输入草稿，收起后再打开，文字还在"
      />
      <p className="muted">effect 计时：{ticks}（hidden 时会停）</p>
    </div>
  );
}

export function ActivityDraft() {
  const [open, setOpen] = useState(true);

  return (
    <section className="panel">
      <h2>7. Activity：关掉再打开，state 还在</h2>
      <p className="lead">
        React 19.2 的 Activity。hidden 会 display:none、卸掉 effect，但保留 state。
      </p>
      <div className="stack">
        <button type="button" className="primary" onClick={() => setOpen((value) => !value)}>
          {open ? '收起（hidden）' : '打开（visible）'}
        </button>
        <Activity mode={open ? 'visible' : 'hidden'}>
          <DraftForm />
        </Activity>
      </div>
      <p className="note">
        对比：{`{open && <DraftForm />}`} 会卸载组件，text 和 ticks 都会丢。
      </p>
    </section>
  );
}
