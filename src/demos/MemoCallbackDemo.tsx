import { memo, useCallback, useMemo, useRef, useState } from 'react';

const Child = memo(function Child({
  label,
  onClick,
}: {
  label: string;
  onClick: () => void;
}) {
  const renders = useRef(0);
  renders.current += 1;
  return (
    <button type="button" onClick={onClick}>
      {label}（子渲染 {renders.current}）
    </button>
  );
});

function heavyFilter(items: number[], keyword: string) {
  // 故意做重活，方便看出有没有重复算
  let checksum = 0;
  for (let i = 0; i < 200000; i++) checksum += i % 7;
  return {
    checksum,
    list: items.filter((n) => String(n).includes(keyword)).slice(0, 8),
  };
}

export function MemoCallbackDemo() {
  const [count, setCount] = useState(0);
  const [stableClicks, setStableClicks] = useState(0);
  const [keyword, setKeyword] = useState('1');
  const calcCountRef = useRef(0);

  const items = useMemo(
    () => Array.from({ length: 200 }, (_, i) => i),
    [],
  );

  // 每次父渲染都是新函数引用 → memo 子组件仍重渲染
  const unstableHandler = () => setCount((value) => value + 1);

  const stableHandler = useCallback(() => {
    setStableClicks((value) => value + 1);
  }, []);

  // keyword 不变时，父组件因 count 重渲染也不会重算
  const filtered = useMemo(() => {
    calcCountRef.current += 1;
    return heavyFilter(items, keyword);
  }, [items, keyword]);

  return (
    <section className="panel">
      <h2>memo / useCallback / useMemo</h2>
      <p className="lead">
        三个都是「少干重复活」，但挡的东西不一样：组件渲染、函数引用、计算结果。
      </p>

      <div className="stack">
        <h3 style={{ margin: 0, fontSize: '1.05rem' }}>1. memo + useCallback</h3>
        <p className="card">
          父 count={count} / 稳定点击={stableClicks}
        </p>
        <button type="button" className="primary" onClick={() => setCount((value) => value + 1)}>
          让父组件重渲染（count+1）
        </button>
        <div className="row">
          <Child label="不稳定 onClick" onClick={unstableHandler} />
          <Child label="useCallback onClick" onClick={stableHandler} />
        </div>
        <p className="note">
          点上面按钮时：左边子组件渲染次数会涨（每次新函数）；右边通常不涨（回调引用稳定 +
          memo 浅比较通过）。
        </p>

        <h3 style={{ margin: '12px 0 0', fontSize: '1.05rem' }}>2. useMemo</h3>
        <div className="row">
          <input
            value={keyword}
            onChange={(event) => setKeyword(event.target.value)}
            placeholder="过滤关键字"
          />
          <button type="button" onClick={() => setCount((value) => value + 1)}>
            只改 count（不该重算 filter）
          </button>
        </div>
        <p className="card">
          过滤结果：{filtered.list.join(', ') || '（无）'} / checksum={filtered.checksum}
          <br />
          heavyFilter 实际执行次数：{calcCountRef.current}
        </p>
        <p className="note">
          只改 count 时，次数不应增加；改 keyword 时才会 +1。
        </p>
      </div>

      <div className="interview-block">
        <h3>三者区别（面试怎么说）</h3>
        <table>
          <thead>
            <tr>
              <th></th>
              <th>React.memo</th>
              <th>useCallback</th>
              <th>useMemo</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>是什么</td>
              <td>高阶组件，包住函数组件</td>
              <td>Hook，缓存<strong>函数引用</strong></td>
              <td>Hook，缓存<strong>计算出来的值</strong></td>
            </tr>
            <tr>
              <td>默认比什么</td>
              <td>props 浅比较，相同则跳过渲染</td>
              <td>依赖不变则返回同一函数</td>
              <td>依赖不变则返回上次的值</td>
            </tr>
            <tr>
              <td>典型用途</td>
              <td>纯展示子组件、列表项</td>
              <td>
                传给 <code>memo</code> 子组件的回调；或放进别的 Hook 依赖
              </td>
              <td>贵的过滤/派生数据；稳定对象/数组 props</td>
            </tr>
            <tr>
              <td>缓存的是</td>
              <td>「要不要再渲染这个组件」</td>
              <td>函数本身（不是执行结果）</td>
              <td>上一次算出来的结果</td>
            </tr>
          </tbody>
        </table>

        <h4>怎么配合</h4>
        <pre>
          <code>{`const onSelect = useCallback((id) => { ... }, []);
const options = useMemo(() => heavyMap(list), [list]);

// memo 子组件：回调和 options 引用都稳，父更新时才可能跳过渲染
<MemoChild onSelect={onSelect} options={options} />`}</code>
        </pre>
        <p>
          口诀：<strong>memo 挡渲染，useCallback 挡「新函数」，useMemo 挡「重新算 / 新对象」。</strong>
          常一起出现：没有稳定的函数/对象 props，memo 很容易失效。
        </p>
        <p>
          <strong>面试金句：</strong>
          <code>useCallback</code> <strong>不改变业务结果，改变的是引用稳定性；只有下游在乎引用时才有意义</strong>
          （下游 = <code>memo</code> 子组件比 props、或别的 Hook 把函数放进 deps）。没有人在乎引用时，直接传函数也说得通。
        </p>

        <h4>useCallback：用 vs 不用（对照）</h4>
        <table>
          <thead>
            <tr>
              <th>场景</th>
              <th>不用</th>
              <th>用了差在哪</th>
              <th>结论</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>普通 Child，只绑点击</td>
              <td>
                <code>{`<Child onClick={() => save()} />`}</code>
              </td>
              <td>几乎无差别（子本来跟着父渲）</td>
              <td>
                <strong>不用</strong>
              </td>
            </tr>
            <tr>
              <td>
                <code>memo</code> 子组件吃回调
              </td>
              <td>父一更新，子照样渲（回调打穿 memo）</td>
              <td>其它 props 不变时子可跳过</td>
              <td>
                <strong>用</strong>
              </td>
            </tr>
            <tr>
              <td>
                回调进了 <code>useEffect(..., [fn])</code>
              </td>
              <td>父随便更新 → effect 反复跑</td>
              <td>deps 稳 → effect 少跑</td>
              <td>
                <strong>用</strong>（或把逻辑写进 Effect，不要这个 fn）
              </td>
            </tr>
            <tr>
              <td>Context 往深层传 API</td>
              <td>
                <code>value</code> 里函数每次新，消费者易整树刷
              </td>
              <td>引用稳，少误伤</td>
              <td>
                <strong>用</strong>（value 也可再 <code>useMemo</code>）
              </td>
            </tr>
            <tr>
              <td>
                列表 <code>map</code> 里内联箭头
              </td>
              <td>
                <code>{`onSelect={() => select(item.id)}`}</code>
                每行都是新函数
              </td>
              <td>
                父里一个稳定 <code>onSelect(id)</code>，行组件才真吃到 memo
              </td>
              <td>
                <strong>改写法</strong>，不是给每行套 callback
              </td>
            </tr>
            <tr>
              <td>自己用的原生 onClick</td>
              <td>
                <code>{`<button onClick={() => submit()}>`}</code>
              </td>
              <td>无收益</td>
              <td>
                <strong>不用</strong>
              </td>
            </tr>
          </tbody>
        </table>
        <pre>
          <code>{`// 对照 1：memo 子 — 不用会打穿
const onSave = useCallback(() => save(name), [name]);
<MemoChild onSave={onSave} />

// 对照 2：effect 依赖 — 不用会多跑
const load = useCallback(() => api.get(id), [id]);
useEffect(() => { load(); }, [load]);
// 更好：直接 useEffect(() => { api.get(id); }, [id]);

// 对照 3：列表 — 一个稳定函数，别每行新建
const onSelect = useCallback((id: string) => select(id), []);
{items.map((item) => (
  <MemoRow key={item.id} id={item.id} onSelect={onSelect} />
))}`}</code>
        </pre>

        <h4>用法注意</h4>
        <ul>
          <li>
            <strong>先测量再加。</strong>
            简单计算、轻量子组件上乱加，可读性变差，收益接近 0。Profiler
            或「确实卡」再上。
          </li>
          <li>
            <strong>依赖必须写对。</strong>
            和 <code>useEffect</code> 一样靠 <code>Object.is</code>；漏依赖会用到过期值，多写依赖会频繁失效。
          </li>
          <li>
            <strong>useMemo 不做语义保证。</strong>
            React 文档写明将来可能丢掉缓存重算；别靠它做「只执行一次」的副作用。有副作用用
            Effect。
          </li>
          <li>
            <strong>useCallback(fn, deps) ≈ useMemo(() =&gt; fn, deps)。</strong>
            只是语义上一个缓存函数、一个缓存值。
          </li>
          <li>
            <strong>对象/数组字面量每次都是新引用。</strong>
            <code>{'<Child style={{ color: "red" }} />'}</code> 会打穿 memo；用 useMemo
            包住或把常量提到组件外。
          </li>
          <li>
            <strong>React Compiler（19 生态）。</strong>
            编译器可自动插入等价记忆化；新项目有 Compiler 时，手写 memo/callback/memo
            往往只留给测过的热点。
          </li>
        </ul>

        <h4>什么时候不用</h4>
        <ul>
          <li>每次依赖都变 → 缓存永远失效，白写</li>
          <li>计算很便宜 → 缓存成本可能高于重算</li>
          <li>子组件本来就很轻，或父很少更新</li>
        </ul>
      </div>
    </section>
  );
}
