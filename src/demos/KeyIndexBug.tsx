import { useState } from 'react';

type Item = { id: string; label: string };

function Row({ item }: { item: Item }) {
  const [text, setText] = useState('');
  return (
    <li className="row" style={{ justifyContent: 'space-between' }}>
      <span>{item.label}</span>
      <input
        value={text}
        onChange={(event) => setText(event.target.value)}
        placeholder="在这里打字"
      />
    </li>
  );
}

export function KeyIndexBug() {
  const [items, setItems] = useState<Item[]>([
    { id: 'a', label: '苹果' },
    { id: 'b', label: '香蕉' },
    { id: 'c', label: '樱桃' },
  ]);
  const [useIndex, setUseIndex] = useState(true);

  function prepend() {
    setItems((current) => [
      { id: crypto.randomUUID(), label: `新品 ${current.length + 1}` },
      ...current,
    ]);
  }

  return (
    <section className="panel">
      <h2>列表 key：为什么不要用 index</h2>
      <p className="lead">
        先在输入框打字，再「头部插入」。用 index 当 key 时，输入内容会错位到别的行。
      </p>
      <div className="stack">
        <div className="row">
          <button
            type="button"
            className={useIndex ? 'primary' : undefined}
            onClick={() => setUseIndex(true)}
          >
            key=index（错误）
          </button>
          <button
            type="button"
            className={!useIndex ? 'primary' : undefined}
            onClick={() => setUseIndex(false)}
          >
            key=id（正确）
          </button>
          <button type="button" onClick={prepend}>
            头部插入一项
          </button>
        </div>
        <ul className="clean">
          {items.map((item, index) => (
            <Row key={useIndex ? index : item.id} item={item} />
          ))}
        </ul>
      </div>
      <p className="note warn">
        index 让 React 误以为「第 0 行还是原来那一行」，于是复用了带旧输入的组件实例。
      </p>
    </section>
  );
}
