import { useEffect, useRef, useState } from 'react';

function StayTimer() {
  const [seconds, setSeconds] = useState(0);

  useEffect(() => {
    const id = window.setInterval(() => {
      setSeconds((value) => value + 1);
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  return <span className="card">已停留 {seconds}s（换房间会重置）</span>;
}

export function UseEffectDeps() {
  const [roomId, setRoomId] = useState('general');
  const [logs, setLogs] = useState<string[]>([]);
  const prevRoomRef = useRef<string | null>(null);

  useEffect(() => {
    // 换房 / StrictMode 重跑 setup 时，先记一笔「清理上一间」，再「订阅当前」。
    // 刻意不把 setLogs 放进 cleanup：开发态 StrictMode 会 setup→cleanup→setup，
    // cleanup 里同步 setState 很容易和紧接着的 setup setState 叠成更新风暴。
    const prev = prevRoomRef.current;
    if (prev !== null) {
      setLogs((current) => [`清理房间 ${prev}`, ...current].slice(0, 6));
    }
    setLogs((current) => [`订阅房间 ${roomId}`, ...current].slice(0, 6));
    prevRoomRef.current = roomId;

    return () => {
      // 这里只做「拆外部订阅」：clearInterval / websocket.close / removeEventListener
      // 本 demo 没有真实连接，所以 cleanup 为空，仅保留结构。
    };
  }, [roomId]);

  return (
    <section className="panel">
      <h2>useEffect：依赖、清理、闭包</h2>
      <p className="lead">
        依赖变了先跑 cleanup，再跑新 effect。计时器 id 必须清掉，否则泄漏或重复订阅。
      </p>
      <div className="stack">
        <div className="row">
          <label>
            房间{' '}
            <select value={roomId} onChange={(event) => setRoomId(event.target.value)}>
              <option value="general">general</option>
              <option value="react">react</option>
              <option value="random">random</option>
            </select>
          </label>
          <StayTimer key={roomId} />
        </div>
        <ul className="clean">
          {logs.map((line, index) => (
            <li key={`${line}-${index}`}>{line}</li>
          ))}
        </ul>
      </div>
      <p className="note">
        StrictMode 开发环境会故意 mount→cleanup→再 mount，日志可能成对出现，这是预期行为。
      </p>
      <p className="note warn">
        日志用 prevRef 在 setup 里补「清理上一间」，避免 cleanup 同步 setState。真实项目里
        cleanup 应只清理外部资源（定时器、订阅），不要靠它驱动 UI state 循环。
      </p>

      <div className="interview-block">
        <h3>面试补充：useEffect 原理与高频问法</h3>

        <h4>1. 它是干什么的？</h4>
        <p>
          把组件和<strong>外部系统</strong>同步：订阅、定时器、DOM 插件、非 React 控件。
          渲染本身应该是纯的；有副作用的事后处理放进 Effect。
        </p>
        <p>官方常强调：不要用 Effect 把 props 派生一份 state，也不要用它响应按钮点击。</p>

        <h4>2. 什么时候跑？和渲染的关系</h4>
        <ol>
          <li>组件渲染（算 JSX）</li>
          <li>React 把变更提交到 DOM（commit）</li>
          <li>浏览器可能已经 paint</li>
          <li>然后才跑 <code>useEffect</code></li>
        </ol>
        <p>
          所以 Effect 里读到的是<strong>已经提交后</strong>的 DOM。若必须在 paint 前同步量布局，用
          <code> useLayoutEffect</code>（会挡住绘制，慎用）。
        </p>

        <h4>3. 依赖数组三档（必背）</h4>
        <table>
          <thead>
            <tr>
              <th>写法</th>
              <th>含义</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>
                <code>useEffect(fn)</code>
              </td>
              <td>每次 commit 后都跑</td>
            </tr>
            <tr>
              <td>
                <code>useEffect(fn, [])</code>
              </td>
              <td>只在挂载后跑一次；卸载时 cleanup</td>
            </tr>
            <tr>
              <td>
                <code>useEffect(fn, [a, b])</code>
              </td>
              <td>
                <code>Object.is</code> 比较，a 或 b 变了才重跑（先 cleanup 旧的）
              </td>
            </tr>
          </tbody>
        </table>

        <h4>4. cleanup 何时调用？</h4>
        <ul>
          <li>依赖变化、即将重跑 Effect 之前</li>
          <li>组件卸载时</li>
          <li>开发态 StrictMode：挂载后会故意跑一遍 mount → cleanup → 再 mount，检查你是否成对清理</li>
        </ul>
        <pre>
          <code>{`useEffect(() => {
  const id = setInterval(...);
  return () => clearInterval(id); // cleanup：清外部资源，别同步 setState 刷列表
}, [roomId]);`}</code>
        </pre>

        <h4>5. 「依赖变了」时本页实际发生了什么？</h4>
        <p>上面「订阅 / 清理」日志来自父组件对 <code>roomId</code> 的 Effect。</p>
        <p>
          计时器清零靠的是 <code>{'<StayTimer key={roomId} />'}</code>：key
          变了 → 旧实例卸载（跑 cleanup 清 interval）→ 新实例挂载（state 从 0 开始）。
        </p>
        <p>
          面试对比：就地更新用 <code>setSeconds(0)</code> + <code>[roomId]</code>；整段状态作废用
          <code> key</code>。默认就地更新，key 不是性能优化手段。
        </p>

        <h4>6. 闭包陷阱（高频）</h4>
        <p>
          Effect 捕获的是<strong>创建它那一次渲染</strong>的 props/state。依赖漏了
          <code> count</code>，定时器里读到的可能一直是旧值。
        </p>
        <ul>
          <li>
            函数式更新：<code>setCount(c =&gt; c + 1)</code>
          </li>
          <li>
            用 ref 存最新值：<code>countRef.current = count</code>
          </li>
          <li>
            19.2：<code>useEffectEvent</code> —— 要最新值，但不想因此重订阅
          </li>
        </ul>

        <h4>7. 插件提示「依赖有问题」怎么整？（eslint）</h4>
        <p>
          常见是 <code>eslint-plugin-react-hooks</code> 的{' '}
          <code>react-hooks/exhaustive-deps</code>：Effect /{' '}
          <code>useMemo</code> / <code>useCallback</code> 里用到的响应式值，依赖数组里没写全就会黄/红。
        </p>
        <p>
          <strong>原则：先信插件，优先改代码；不要一上来就 disable。</strong>
          漏依赖 = 闭包旧值；乱补依赖 = 多跑 / 死循环。要的是「依赖正确且引用稳」。
        </p>
        <table>
          <thead>
            <tr>
              <th>告警/现象</th>
              <th>常见改法</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>
                Missing dependency: <code>x</code>
              </td>
              <td>
                把 <code>x</code> 加进 deps；若加了会多跑，再想办法让 <code>x</code> 引用稳，或换写法（见下）
              </td>
            </tr>
            <tr>
              <td>
                Effect 里用了函数 <code>fn</code>，提示加 <code>fn</code>
              </td>
              <td>
                <code>useCallback</code> 包 <code>fn</code>；或把 <code>fn</code> 逻辑挪进 Effect 里；或
                19.2 <code>useEffectEvent</code>（要最新值但不想重订阅）
              </td>
            </tr>
            <tr>
              <td>
                对象/数组字面量进 deps，Effect 每次都跑
              </td>
              <td>
                <code>useMemo</code> 稳住，或拆成原始字段（<code>user.id</code>）当依赖
              </td>
            </tr>
            <tr>
              <td>
                只想挂载跑一次，但用了 props/state
              </td>
              <td>
                空依赖 + 用了外部值是刻意撒谎；要么接受「值变就重跑」，要么
                ref / <code>useEffectEvent</code>，别假装没依赖
              </td>
            </tr>
            <tr>
              <td>
                补依赖后死循环
              </td>
              <td>
                Effect 里 setState 又改到自己的依赖 → 改成函数式更新、派生改渲染期计算、或拆依赖
              </td>
            </tr>
          </tbody>
        </table>
        <h4 style={{ fontSize: '1rem' }}>7.1 「fn 只是顺带」——要不要进 deps？</h4>
        <p>
          很常见的纠结：Effect <strong>真正该跟着变的只有</strong> <code>roomId</code>，
          <code>onMessage</code> 只是订阅时顺带挂上的回调。直觉是「变量变了才走
          Effect，fn 不用进 deps」。
        </p>
        <p>
          <strong>先分清你要哪一种语义：</strong>
        </p>
        <table>
          <thead>
            <tr>
              <th>你真正想要的</th>
              <th>fn 进不进 deps</th>
              <th>怎么写</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>
                <code>roomId</code> 变才重连；回调里随时读<strong>最新</strong>其它值（theme、user…）
              </td>
              <td>
                <strong>故意不进</strong>
              </td>
              <td>
                <code>useEffectEvent</code>（或 ref 存最新值）。这才是「fn 只是顺带」
              </td>
            </tr>
            <tr>
              <td>
                回调本身变了也该重跑（比如换了一套 fetch 实现 / 闭包里的 id 变了）
              </td>
              <td>
                <strong>要进</strong>
              </td>
              <td>
                <code>useCallback</code> 稳住后再进 deps，或逻辑直接写进 Effect
              </td>
            </tr>
            <tr>
              <td>
                普通函数每次渲染新建，又写进 deps
              </td>
              <td>
                进了等于「每次渲染都重跑」
              </td>
              <td>
                别这么干——要么稳住，要么别让 Effect 依赖这个函数
              </td>
            </tr>
          </tbody>
        </table>
        <pre>
          <code>{`// ❌ 直觉写法：fn 不进 deps（eslint 会报；且闭包可能旧）
function Chat({ roomId, theme }) {
  const onMessage = (msg) => {
    show(msg, theme); // theme 变了也不会重订阅，但可能一直读到旧 theme
  };
  useEffect(() => {
    const sub = connect(roomId, onMessage);
    return () => sub.close();
  }, [roomId]); // 缺 onMessage —— 「顺带」但撒谎了
}

// ❌ 为消告警把不稳定 fn 丢进 deps → roomId 没变也会反复断连重连
useEffect(() => {
  const sub = connect(roomId, onMessage);
  return () => sub.close();
}, [roomId, onMessage]); // onMessage 每渲一新 → 等于每渲重跑

// ✅ 语义 A：id 变才请求 —— 别造 fn 依赖，逻辑放进 Effect
useEffect(() => {
  api.get(roomId);
}, [roomId]);

// ✅ 语义 B：只要 roomId 变才重连；回调总读最新 theme（fn 故意不进 deps）
const onMessage = useEffectEvent((msg) => {
  show(msg, theme); // 永远最新 theme，但不触发重连
});
useEffect(() => {
  const sub = connect(roomId, onMessage);
  return () => sub.close();
}, [roomId]); // onMessage 是 Effect Event，规定不进 deps

// ✅ 没 useEffectEvent 时的老写法：ref
const themeRef = useRef(theme);
themeRef.current = theme;
useEffect(() => {
  const sub = connect(roomId, (msg) => show(msg, themeRef.current));
  return () => sub.close();
}, [roomId]);`}</code>
        </pre>
        <h4 style={{ fontSize: '1rem' }}>7.2 变量变了 → 重新请求 / 再处理展示</h4>
        <p>
          另一种更常见：不是「订阅房间」，而是{' '}
          <strong>某个条件变了，要重新打 API 拿最新数据再展示</strong>；或顺带做一点展示侧处理。业务上未必觉得「跟
          id 绑得很死」——可能是 keyword、tab、page、筛选条件，逻辑只是「变了就刷新」。
        </p>
        <p>
          <strong>deps 写的是「什么变了要重跑」，不是「逻辑跟谁感情深」。 </strong>
          触发刷新的那些值进数组；请求/处理写在 Effect 里即可，不必再抽一个
          <code>load()</code> 再纠结它进不进 deps。
        </p>
        <pre>
          <code>{`// ✅ 典型：条件变了 → 重新请求 → setState 展示
// keyword / page 才是「何时重跑」；不要再包一层 load 进 deps
useEffect(() => {
  let cancelled = false;
  setLoading(true);
  api.search({ keyword, page }).then((data) => {
    if (!cancelled) {
      setList(data);
      setLoading(false);
    }
  });
  return () => { cancelled = true; }; // 或 AbortController
}, [keyword, page]);

// ✅ 请求里还要读「最新但不必触发重跑」的值（比如埋点用的 theme）
const track = useEffectEvent((rows) => {
  analytics.view(rows.length, theme); // theme 变不重新请求
});
useEffect(() => {
  let cancelled = false;
  api.search({ keyword }).then((data) => {
    if (!cancelled) {
      setList(data);
      track(data);
    }
  });
  return () => { cancelled = true; };
}, [keyword]);

// ❌ 别把「展示用派生数据」塞进 Effect
useEffect(() => {
  setVisible(list.filter((x) => x.ok)); // 纯计算
}, [list]);
// ✅ 渲染期算（贵再 useMemo）
const visible = list.filter((x) => x.ok);
// const visible = useMemo(() => list.filter((x) => x.ok), [list]);`}</code>
        </pre>
        <table>
          <thead>
            <tr>
              <th>你想做的事</th>
              <th>用不用 Effect</th>
              <th>deps / 注意</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>keyword/page/id 变了 → 重新打 API → 展示</td>
              <td>
                <strong>用</strong>（同步外部：网络）
              </td>
              <td>
                写触发请求的变量；逻辑内联；记得取消过期请求
              </td>
            </tr>
            <tr>
              <td>拿到列表后 filter/sort 再显示</td>
              <td>
                <strong>不用</strong>
              </td>
              <td>
                渲染期计算 / <code>useMemo</code>，别 setState 回写
              </td>
            </tr>
            <tr>
              <td>请求成功后再 toast / 埋点 / 写 localStorage</td>
              <td>可跟在请求 Effect 里，或 Event</td>
              <td>
                不触发重跑的值用 <code>useEffectEvent</code>，别塞进 deps
              </td>
            </tr>
            <tr>
              <td>「逻辑跟 id 不强，只是变了就刷新」</td>
              <td>同上，仍是 Effect</td>
              <td>
                deps = 所有会触发刷新的输入（id 或 keyword 都一样）
              </td>
            </tr>
          </tbody>
        </table>
        <p>
          <strong>一句话（合并 7.1）：</strong>
          「只想在某几个变量变时跑」→ 那几个才是 deps。顺带的回调若还要读其它会变的值，
          <strong>不要把不稳定 fn 塞进 deps 凑数</strong>，用 <code>useEffectEvent</code> / ref
          把「读最新」和「何时重跑」拆开。eslint 报缺 fn 时，先问：fn
          变了是否也该重跑？不该 → Event/ref；该 → 写全并稳住，或内联进 Effect。
          「变了就重新请求」把请求写进 Effect，deps 写触发条件，别为了消黄线多造一层函数依赖。
        </p>
        <pre>
          <code>{`// ❌ 为消黄线粗暴关掉（面试减分）
// eslint-disable-next-line react-hooks/exhaustive-deps

// ✅ 写法 A：依赖写全 + 稳住函数
const fetchUser = useCallback(() => api.get(userId), [userId]);
useEffect(() => { fetchUser(); }, [fetchUser]);

// ✅ 写法 B：逻辑放进 Effect，少一个「函数依赖」
useEffect(() => { api.get(userId); }, [userId]);

// ✅ 写法 C：要最新值，但不想重订阅（19.2）—— fn 故意不进 deps
const onMessage = useEffectEvent((msg) => {
  console.log(theme, msg);
});
useEffect(() => {
  const sub = connect(roomId, onMessage);
  return () => sub.close();
}, [roomId]);`}</code>
        </pre>
        <p>
          <strong>什么时候才 disable？</strong>
          极少数确认「挂载只跑一次、且用 ref 读最新值」的遗留代码，并写清注释为什么安全。新代码优先
          A/B/C，不要靠关规则混过去。
        </p>

        <h4>8. Maximum update depth exceeded —— 怎么排？</h4>
        <p>报错含义：某次更新又触发了同组件（或链路）上的更新，短时间内超过深度限制。</p>
        <p>
          <strong>本页原先的坑：</strong>
          Effect 里 <code>setLogs</code>（订阅），cleanup 里再同步 <code>setLogs</code>（清理）。开发态
          StrictMode 会连续 setup→cleanup→setup，等于短时间多次 setState；再叠上其它更新，就可能把更新打爆。
        </p>
        <p>
          <strong>改法：</strong>
          cleanup 只做「拆订阅 / clearInterval」这类外部清理；若一定要改 React
          state，延后到 <code>queueMicrotask</code> / <code>setTimeout(0)</code>，或换 room
          时在 setup 里根据 prevRef 写「清理上一间」日志，避免 cleanup 同步 setState。
        </p>
        <p>
          <strong>排查步骤（通用）：</strong>
        </p>
        <ol>
          <li>
            看控制台堆栈：是哪个组件、哪一行 <code>setState</code> / <code>dispatch</code>
          </li>
          <li>
            搜该组件里的 <code>useEffect</code> / <code>useLayoutEffect</code>：有没有缺依赖数组？依赖是不是每次渲染都是新引用（字面量对象、内联函数）？
          </li>
          <li>
            问：「Effect 里的 setState，会不会改到自己的依赖？」——改到了就是典型死循环
          </li>
          <li>
            React DevTools → Profiler：看是否某一组件在狂闪重渲染
          </li>
          <li>
            二分：临时注释半个 Effect，或在可疑 <code>setX</code> 处下断点，看调用栈是否从 Effect 进来又绕回去
          </li>
          <li>
            记得开发态有 StrictMode 双调用，会把「cleanup 里 setState」类问题放大；可用对比：临时去掉
            <code>StrictMode</code> 看是否还炸（修根因，不要靠关 StrictMode 混上线）
          </li>
        </ol>
        <pre>
          <code>{`// 典型死循环
useEffect(() => {
  setUser({ ...user, nick: 'a' }); // 每次新对象
}, [user]); // user 变了 → 再跑 Effect → 再 setUser → …`}</code>
        </pre>

        <h4>9. 和 class 生命周期怎么对应？（偶尔会问）</h4>
        <table>
          <thead>
            <tr>
              <th>大致对应</th>
              <th>说明</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>
                <code>[]</code> + cleanup
              </td>
              <td>
                类似 mount / unmount（但 StrictMode 下开发环境会多一对）
              </td>
            </tr>
            <tr>
              <td>
                <code>[dep]</code>
              </td>
              <td>
                不像单纯的 <code>componentDidUpdate</code>：变了会先清理再订阅
              </td>
            </tr>
          </tbody>
        </table>
        <p>更准确的说法：Effect 表达的是「和外部系统保持同步」，不是生命周期钩子的一一翻译。</p>

        <h4>10. 不该用 useEffect 的情况（加分）</h4>
        <p>判断口诀：这件事是不是「渲染后同步外部系统」？不是，就别塞 Effect。</p>

        <p>
          <strong>10.1 从 props / state 派生数据</strong>
        </p>
        <pre>
          <code>{`// ❌ props 变 → Effect 再写一份 fullName，多一次渲染，还可能闪旧值
function User({ first, last }) {
  const [fullName, setFullName] = useState('');
  useEffect(() => {
    setFullName(first + ' ' + last);
  }, [first, last]);
  return <p>{fullName}</p>;
}

// ✅ 渲染时直接算（贵再包 useMemo）
function User({ first, last }) {
  const fullName = first + ' ' + last;
  // const fullName = useMemo(() => heavy(first, last), [first, last]);
  return <p>{fullName}</p>;
}`}</code>
        </pre>

        <p>
          <strong>10.2 用户点击 / 打开弹层 —— 事件的直接后果</strong>
        </p>
        <pre>
          <code>{`// ❌ 点击只打标，真正打开挪到 Effect（多绕一层）
const [open, setOpen] = useState(false);
const [shouldOpen, setShouldOpen] = useState(false);
<button onClick={() => setShouldOpen(true)} />
useEffect(() => {
  if (shouldOpen) {
    setOpen(true);
    setShouldOpen(false);
  }
}, [shouldOpen]);

// ✅ 点击里直接改 open
const [open, setOpen] = useState(false);
<button onClick={() => setOpen(true)}>打开</button>
{open && <Dialog onClose={() => setOpen(false)} />}`}</code>
        </pre>
        <p>
          注意：<code>open</code> 本身进 Effect 不一定错。若是「open 变了 → 锁 body 滚动 /
          自动 focus」，那是同步外部系统，可以用 Effect。错的是「用 Effect 代替 onClick」。
        </p>
        <pre>
          <code>{`// ✅ 正当：根据 open 同步浏览器
useEffect(() => {
  if (!open) return;
  const prev = document.body.style.overflow;
  document.body.style.overflow = 'hidden';
  return () => { document.body.style.overflow = prev; };
}, [open]);`}</code>
        </pre>

        <p>
          <strong>10.3 数据请求</strong>
        </p>
        <pre>
          <code>{`// ⚠️ 能跑，但是手写题/遗留写法：要自己处理竞态、取消、缓存
useEffect(() => {
  let cancelled = false;
  fetch(\`/api/user/\${id}\`)
    .then((r) => r.json())
    .then((data) => { if (!cancelled) setUser(data); });
  return () => { cancelled = true; };
}, [id]);

// ✅ 现代栈优先：路由 loader / RSC 直接 await / TanStack Query
// const { data } = useQuery({ queryKey: ['user', id], queryFn: () => getUser(id) });
// 或 Server Component: const user = await db.user.find(id);`}</code>
        </pre>

        <p>
          <strong>10.4 链式「A 变了再 set B」</strong>
        </p>
        <pre>
          <code>{`// ❌ selection 变了 → Effect 里再 set items，多一轮提交
const [selection, setSelection] = useState('all');
const [items, setItems] = useState(allItems);
useEffect(() => {
  setItems(allItems.filter((x) => x.type === selection));
}, [selection]);

// ✅ B 能从 A 算出来就不要存 B
const [selection, setSelection] = useState('all');
const items = allItems.filter((x) => x.type === selection);

// ✅ 若两次更新属于同一次交互，合并进事件里
function onSelect(next) {
  setSelection(next);
  setPage(1); // 换筛选同时重置页码，不必等 Effect
}`}</code>
        </pre>

        <p>
          <strong>对照小结</strong>
        </p>
        <table>
          <thead>
            <tr>
              <th>场景</th>
              <th>别用 Effect</th>
              <th>可以 / 应该用 Effect</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>fullName、过滤列表</td>
              <td>setState 存派生结果</td>
              <td>—</td>
            </tr>
            <tr>
              <td>打开 Modal</td>
              <td>点击 → flag → Effect → setOpen</td>
              <td>open 后锁滚动、focus trap</td>
            </tr>
            <tr>
              <td>拉用户详情</td>
              <td>业务里优先 Query/RSC</td>
              <td>手写题：fetch + abort/cancelled</td>
            </tr>
            <tr>
              <td>筛选 + 重置页码</td>
              <td>selection→Effect→setPage</td>
              <td>—</td>
            </tr>
            <tr>
              <td>订阅房间 / 定时器</td>
              <td>—</td>
              <td>本页这种，正是 Effect 的活</td>
            </tr>
          </tbody>
        </table>

        <h4>11. 口头模板（30 秒版）</h4>
        <p>
          useEffect 用来在 commit 之后同步外部系统；依赖用 Object.is
          比较决定是否重跑；重跑前和卸载时执行 cleanup；依赖必须完整否则闭包会拿到旧值；开发态
          StrictMode 会故意双调用以暴露漏清理。eslint 报缺依赖时优先改代码（写全 /
          useCallback / 逻辑内联 / useEffectEvent），不要一上来 disable。能算出来的状态和用户事件不要塞进
          Effect。cleanup 里同步 setState 要特别小心，那是 Maximum update depth 的常见来源之一。
        </p>
      </div>
    </section>
  );
}
