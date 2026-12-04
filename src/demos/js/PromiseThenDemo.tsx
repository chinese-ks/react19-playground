import { useState } from 'react';

async function runThenChains(): Promise<string[]> {
  const logs: string[] = [];
  const log = (msg: string) => logs.push(msg);

  log('sync: start');

  // executor 里是同步的
  new Promise<void>((resolve) => {
    log('sync: inside executor');
    resolve();
  }).then(() => {
    log('micro: then after resolve');
  });

  Promise.resolve(1)
    .then((v) => {
      log(`micro: then 得到 ${v}，返回 2`);
      return 2;
    })
    .then((v) => {
      log(`micro: 下一 then 得到 ${v}`);
      return Promise.resolve(3);
    })
    .then((v) => {
      log(`micro: 解开 Promise 后得到 ${v}`);
    });

  Promise.resolve()
    .then(() => {
      log('micro: 即将 throw');
      throw new Error('boom');
    })
    .then(() => {
      log('不会进这里');
    })
    .catch((err: Error) => {
      log(`micro: catch ${err.message}`);
      return 'recovered';
    })
    .then((v) => {
      log(`micro: catch 后继续 then → ${v}`);
    });

  // 等微任务都清空
  await Promise.resolve();
  await Promise.resolve();
  await Promise.resolve();
  log('sync-ish: 微任务基本清空后');
  return logs;
}

export function PromiseThenDemo() {
  const [logs, setLogs] = useState<string[]>([]);

  return (
    <section className="panel">
      <h2>Promise 与 .then</h2>
      <p className="lead">
        executor 同步执行；<code>.then</code> 回调进微任务。返回值决定下一环收到什么。
      </p>
      <div className="stack">
        <button
          type="button"
          className="primary"
          onClick={() => {
            void runThenChains().then(setLogs);
          }}
        >
          跑 then 链示例
        </button>
        <ol className="clean">
          {logs.map((line, index) => (
            <li key={`${index}-${line}`}>
              {index + 1}. {line}
            </li>
          ))}
        </ol>
      </div>

      <div className="interview-block">
        <h3>面试要点</h3>
        <ul>
          <li>状态：pending → fulfilled / rejected，一经落地不可再改。</li>
          <li>
            <code>new Promise(fn)</code> 的 <code>fn</code> <strong>同步</strong>执行；
            <code>resolve</code> 之后注册的 <code>then</code> 仍异步微任务。
          </li>
          <li>
            <code>then</code> 返回普通值 → 下一 then 收到该值；返回 Promise →
            等它落地；throw → 走后面的 reject/catch。
          </li>
          <li>
            <code>async</code> 函数返回 Promise；<code>await x</code> 近似
            <code>Promise.resolve(x).then(...)</code>，后面的代码在微任务继续。
          </li>
        </ul>
        <pre>
          <code>{`Promise.resolve(1)
  .then((v) => v + 1)           // 得到 2
  .then((v) => Promise.resolve(v + 1)) // 得到 3
  .then((v) => { throw new Error(String(v)); })
  .catch((e) => 'ok');          // 得到 'ok'`}</code>
        </pre>
      </div>
    </section>
  );
}
