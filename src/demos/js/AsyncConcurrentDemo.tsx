import { useState } from 'react';

function fakeRequest(name: string, ms: number): Promise<string> {
  return new Promise((resolve) => {
    setTimeout(() => resolve(`${name}(${ms}ms)`), ms);
  });
}

type RunResult = {
  mode: string;
  elapsed: number;
  values: string[];
  timeline: string[];
};

async function runSerial(): Promise<RunResult> {
  const timeline: string[] = [];
  const t0 = performance.now();
  const ids = [
    { name: 'A', ms: 200 },
    { name: 'B', ms: 200 },
    { name: 'C', ms: 200 },
  ];

  timeline.push('开始串行：for 里一个个 await');
  const values: string[] = [];
  for (const item of ids) {
    timeline.push(`await ${item.name}…（上一个没完就不会发下一个）`);
    values.push(await fakeRequest(item.name, item.ms));
    timeline.push(`拿到 ${item.name}`);
  }

  return {
    mode: '串行 for-await（会阻塞总耗时≈相加）',
    elapsed: performance.now() - t0,
    values,
    timeline,
  };
}

async function runConcurrent(): Promise<RunResult> {
  const timeline: string[] = [];
  const t0 = performance.now();

  timeline.push('同时创建三个 Promise（此时请求已并发发出）');
  const pA = fakeRequest('A', 200);
  const pB = fakeRequest('B', 200);
  const pC = fakeRequest('C', 200);

  timeline.push('await Promise.all([...]) 等全部结束，不互相等待启动');
  const values = await Promise.all([pA, pB, pC]);
  timeline.push('全部完成');

  return {
    mode: '并发：先发请求再 Promise.all（总耗时≈最慢那个）',
    elapsed: performance.now() - t0,
    values,
    timeline,
  };
}

async function runConcurrentMap(): Promise<RunResult> {
  const timeline: string[] = [];
  const t0 = performance.now();
  const ids = [
    { name: 'A', ms: 200 },
    { name: 'B', ms: 200 },
    { name: 'C', ms: 200 },
  ];

  timeline.push('ids.map(async ...) 也会立刻启动每个 async（注意：map 不等待）');
  const tasks = ids.map(async (item) => {
    timeline.push(`启动 ${item.name}`);
    return fakeRequest(item.name, item.ms);
  });
  const values = await Promise.all(tasks);
  timeline.push('Promise.all 收齐');

  return {
    mode: '并发：map + Promise.all（写法常见）',
    elapsed: performance.now() - t0,
    values,
    timeline,
  };
}

export function AsyncConcurrentDemo() {
  const [result, setResult] = useState<RunResult | null>(null);
  const [pending, setPending] = useState(false);

  async function run(fn: () => Promise<RunResult>) {
    setPending(true);
    setResult(null);
    try {
      setResult(await fn());
    } finally {
      setPending(false);
    }
  }

  return (
    <section className="panel">
      <h2>async/await 并发请求</h2>
      <p className="lead">
        <code>await</code> 会暂停<strong>当前 async 函数</strong>，不是卡住整个 JS
        线程。但若在循环里一个个 await，请求会变成串行，总时间相加。并发要先一起发出去，再{' '}
        <code>await Promise.all</code>。
      </p>

      <div className="stack">
        <div className="row">
          <button
            type="button"
            disabled={pending}
            onClick={() => void run(runSerial)}
          >
            串行 for-await
          </button>
          <button
            type="button"
            className="primary"
            disabled={pending}
            onClick={() => void run(runConcurrent)}
          >
            并发 Promise.all
          </button>
          <button
            type="button"
            disabled={pending}
            onClick={() => void run(runConcurrentMap)}
          >
            map + all
          </button>
        </div>
        {pending && <p className="muted">跑着…</p>}
        {result && (
          <>
            <p className="card">
              {result.mode}
              <br />
              耗时约 <strong>{result.elapsed.toFixed(0)} ms</strong>（3×200ms
              串行≈600，并发≈200）
              <br />
              结果：{result.values.join('，')}
            </p>
            <ol className="clean">
              {result.timeline.map((line, index) => (
                <li key={`${index}-${line}`}>
                  {index + 1}. {line}
                </li>
              ))}
            </ol>
          </>
        )}
      </div>

      <div className="interview-block">
        <h3>面试怎么答</h3>

        <h4>1. 「不阻塞」指什么？</h4>
        <ul>
          <li>
            <code>await</code> 只暂停<strong>这个 async 函数的后续代码</strong>，调用栈会腾出来跑别的同步活、微任务、宏任务（渲染、点击还能响应）。
          </li>
          <li>
            它不是开多线程；网络在浏览器后台，JS 仍是单线程事件循环。
          </li>
        </ul>

        <h4>2. 串行（慢，总时间相加）</h4>
        <pre>
          <code>{`// ❌ 看起来用了 async，其实一个接一个
async function loadAll(ids) {
  const list = [];
  for (const id of ids) {
    const data = await fetch('/api/' + id).then((r) => r.json());
    list.push(data);
  }
  return list;
}`}</code>
        </pre>

        <h4>3. 并发（快，总时间≈最慢那个）</h4>
        <pre>
          <code>{`// ✅ 先同时发出去，再一起等
async function loadAll(ids) {
  const tasks = ids.map((id) =>
    fetch('/api/' + id).then((r) => r.json()),
  );
  return Promise.all(tasks);
}

// 或手写三个
const [a, b, c] = await Promise.all([
  fetchA(),
  fetchB(),
  fetchC(),
]);`}</code>
        </pre>

        <h4>4. 常见追问</h4>
        <ul>
          <li>
            <code>for...of</code> + <code>await</code> → 串行；<code>map</code> 出
            Promise 数组再 <code>all</code> → 并发。
          </li>
          <li>
            要「全部有结果不论成败」用 <code>Promise.allSettled</code>；要限流（最多 3
            个同时）自己加池子或库，不是裸 all。
          </li>
          <li>
            一个失败 all 就挂：需要 fail-fast 就用 all；要容错用 allSettled 或单独
            catch。
          </li>
          <li>
            和 <code>Promise.race</code>：race 只要第一个结束（可做超时），不是等全部。
          </li>
        </ul>
      </div>
    </section>
  );
}
