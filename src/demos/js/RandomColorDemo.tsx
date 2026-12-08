import { useState } from 'react';
import { randomHex, randomRgba } from './randomColor';

export function RandomColorDemo() {
  const [rgba, setRgba] = useState(() => randomRgba(1));
  const [hex, setHex] = useState(() => randomHex());
  const [alpha, setAlpha] = useState(1);

  return (
    <section className="panel">
      <h2>手写随机颜色：rgba / #hex</h2>
      <p className="lead">
        高频手撕：用 <code>Math.random</code> 生成颜色字符串。注意 hex 要补零、rgba 的 a
        在 0–1。
      </p>

      <div className="stack">
        <div className="row">
          <button type="button" className="primary" onClick={() => setRgba(randomRgba(alpha))}>
            生成 rgba
          </button>
          <label>
            alpha{' '}
            <input
              type="number"
              min={0}
              max={1}
              step={0.1}
              value={alpha}
              onChange={(event) => setAlpha(Number(event.target.value))}
              style={{ width: 64 }}
            />
          </label>
        </div>
        <div
          className="card"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 12,
            background: rgba,
            color: '#111',
            minHeight: 56,
          }}
        >
          <code style={{ background: 'rgba(255,255,255,.85)', padding: '4px 8px' }}>{rgba}</code>
        </div>

        <div className="row">
          <button type="button" className="primary" onClick={() => setHex(randomHex())}>
            生成 #hex
          </button>
        </div>
        <div
          className="card"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 12,
            background: hex,
            color: '#111',
            minHeight: 56,
          }}
        >
          <code style={{ background: 'rgba(255,255,255,.85)', padding: '4px 8px' }}>{hex}</code>
        </div>
      </div>

      <div className="interview-block">
        <h3>可默写版本</h3>
        <pre>
          <code>{`// 1) rgba
function randomRgba(alpha = 1) {
  const r = Math.floor(Math.random() * 256);
  const g = Math.floor(Math.random() * 256);
  const b = Math.floor(Math.random() * 256);
  const a = Math.min(1, Math.max(0, alpha));
  return \`rgba(\${r}, \${g}, \${b}, \${a})\`;
}

// 2) #RRGGBB
function randomHex() {
  const toHex = (n) => n.toString(16).padStart(2, '0');
  const r = Math.floor(Math.random() * 256);
  const g = Math.floor(Math.random() * 256);
  const b = Math.floor(Math.random() * 256);
  return \`#\${toHex(r)}\${toHex(g)}\${toHex(b)}\`;
}`}</code>
        </pre>

        <h4>考点 / 易错</h4>
        <ul>
          <li>
            <code>Math.random()</code> → <code>[0, 1)</code>，乘 256 再{' '}
            <code>floor</code> 才得到 0–255
          </li>
          <li>
            hex 必须 <code>padStart(2, '0')</code>，否则 <code>10</code> 会变成{' '}
            <code>#a</code> 这种非法短串
          </li>
          <li>
            也可用{' '}
            <code>{`#${Math.floor(Math.random() * 0xffffff).toString(16).padStart(6, '0')}`}</code>
            ，但要补满 6 位
          </li>
          <li>
            rgba 的 alpha 是 0–1，不是 0–255；需要透明时别忘了传 a
          </li>
          <li>
            追问：带 alpha 的 hex → <code>#RRGGBBAA</code>（同样两位补零）
          </li>
        </ul>

        <h4>带透明度的 #（加分）</h4>
        <pre>
          <code>{`function randomHexAlpha(alpha = 1) {
  const toHex = (n) => n.toString(16).padStart(2, '0');
  const r = Math.floor(Math.random() * 256);
  const g = Math.floor(Math.random() * 256);
  const b = Math.floor(Math.random() * 256);
  const a = Math.round(Math.min(1, Math.max(0, alpha)) * 255);
  return \`#\${toHex(r)}\${toHex(g)}\${toHex(b)}\${toHex(a)}\`;
}`}</code>
        </pre>
      </div>
    </section>
  );
}
