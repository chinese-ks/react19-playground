import { useEffect, useMemo, useState } from 'react';
import { debounce } from './debounce';

export function DebounceDemo() {
  const [text, setText] = useState('');
  const [rawCount, setRawCount] = useState(0);
  const [debouncedCount, setDebouncedCount] = useState(0);
  const [debouncedText, setDebouncedText] = useState('');
  const [logs, setLogs] = useState<string[]>([]);

  const debouncedSearch = useMemo(
    () =>
      debounce((value: string) => {
        setDebouncedCount((n) => n + 1);
        setDebouncedText(value);
        setLogs((current) =>
          [`请求：q=${value || '（空）'}`, ...current].slice(0, 6),
        );
      }, 400),
    [],
  );

  useEffect(() => () => debouncedSearch.cancel(), [debouncedSearch]);

  return (
    <section className="panel">
      <h2>debounce 防抖</h2>
      <p className="lead">
        连续触发时，只有<strong>停下来一段时间之后</strong>才真正执行一次。搜索框、窗口 resize
        常用。对比 throttle：节流是「每隔一段时间至少/至多执行一次」。
      </p>

      <div className="stack">
        <input
          value={text}
          placeholder="连续打字，看请求次数"
          onChange={(event) => {
            const value = event.target.value;
            setText(value);
            setRawCount((n) => n + 1);
            debouncedSearch(value);
          }}
        />
        <div className="row">
          <span className="card">输入事件次数：{rawCount}</span>
          <span className="card">防抖后请求次数：{debouncedCount}</span>
        </div>
        <p className="muted">防抖后的关键字：{debouncedText || '（还没有）'}</p>
        <ul className="clean">
          {logs.map((line, index) => (
            <li key={`${index}-${line}`}>{line}</li>
          ))}
        </ul>
      </div>

      <div className="interview-block">
        <h3>它是什么？</h3>
        <p>
          假设你在搜索框狂敲：「a」「ap」「app」「appl」「apple」。如果不防抖，每次按键都发请求。
          防抖后：你停 400ms 不再输入，才发一次 <code>q=apple</code>。
        </p>

        <h4>可默写版本</h4>
        <pre>
          <code>{`function debounce(fn, wait) {
  let timer = null;
  return function debounced(...args) {
    if (timer) clearTimeout(timer);
    timer = setTimeout(() => {
      timer = null;
      fn.apply(this, args);
    }, wait);
  };
}`}</code>
        </pre>

        <h4>和 throttle、和 React 的关系</h4>
        <table>
          <thead>
            <tr>
              <th></th>
              <th>debounce 防抖</th>
              <th>throttle 节流</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>直觉</td>
              <td>停稳了再做</td>
              <td>每隔 N ms 做一次</td>
            </tr>
            <tr>
              <td>例子</td>
              <td>搜索建议、提交按钮连点</td>
              <td>滚动位置上报、拖拽跟手</td>
            </tr>
          </tbody>
        </table>
        <ul>
          <li>
            实现靠 <code>setTimeout</code> + <code>clearTimeout</code>：每次触发先清掉上一次预约。
          </li>
          <li>
            React 里：输入框立刻显示（受控 state），请求用防抖值；也可以对照左侧「防抖输入」
            demo。
          </li>
          <li>
            <code>useDeferredValue</code> 不是防抖：它不减少请求/计算次数，只保证输入先画出来。
          </li>
          <li>组件卸载时调用 <code>cancel</code>，避免卸载后还 setState。</li>
        </ul>
      </div>
    </section>
  );
}
