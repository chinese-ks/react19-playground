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

  // 链上若 return 了新 Promise，要多等几拍微任务才能收齐
  for (let i = 0; i < 10; i++) {
    await Promise.resolve();
  }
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
        <h3>本页 1～10 为啥是这个顺序</h3>
        <p>
          规则没变：同步先跑完 → 再按<strong>入队顺序</strong>清空微任务。变复杂的是：有三条
          Promise 链并行排队，且「return 一个新 Promise」会多插一拍。
        </p>
        <ol>
          <li>
            <strong>sync: start</strong> — 普通同步日志。
          </li>
          <li>
            <strong>sync: inside executor</strong> — <code>new Promise(fn)</code> 的{' '}
            <code>fn</code> 当场执行；这里 <code>resolve()</code> 也是同步的，但后面的{' '}
            <code>.then</code> 不会立刻跑，只是把回调推进微任务队列（记为链 A）。
          </li>
          <li>
            <strong>micro: then after resolve</strong> — 同步段结束后开始清微任务；链 A 的
            then 最先入队，所以先跑。
          </li>
          <li>
            <strong>micro: then 得到 1，返回 2</strong> — 链 B（
            <code>Promise.resolve(1).then...</code>）在同步阶段第二个注册，排在 A 后面；跑完返回普通值{' '}
            <code>2</code>，于是把「下一环 then」再排进微任务队列。
          </li>
          <li>
            <strong>micro: 即将 throw</strong> — 链 C 在同步阶段第三个注册，其第一个 then
            此时出队；里面 <code>throw</code>，后面那个「成功 then」被跳过（所以看不到「不会进这里」）。
          </li>
          <li>
            <strong>micro: 下一 then 得到 2</strong> — 来自第 4 步返回 <code>2</code> 后新入队的回调；这里{' '}
            <code>return Promise.resolve(3)</code>，下一环要<strong>等这个新 Promise
            落地</strong>，还会再多一拍微任务，所以「解开 3」不会紧挨着出现。
          </li>
          <li>
            <strong>micro: catch boom</strong> — 链 C 抛错后，走 <code>.catch</code>；返回{' '}
            <code>'recovered'</code>，又把后面的 then 入队。
          </li>
          <li>
            <strong>micro: catch 后继续 then → recovered</strong> — catch
            恢复后的下一环，收到的就是返回值。
          </li>
          <li>
            <strong>micro: 解开 Promise 后得到 3</strong> — 第 6 步里那个内层{' '}
            <code>Promise.resolve(3)</code> 此时才真正把值交给外层下一环 then（多等的那一拍）。
          </li>
          <li>
            <strong>sync-ish: 微任务基本清空后</strong> — 这是演示函数里一串{' '}
            <code>await Promise.resolve()</code> 排空队列之后才打印的；名字带 sync-ish，其实仍在
            async 续跑的微任务时机，只是表示「前面那些 then 都跑完了」。
          </li>
        </ol>
        <p>
          <strong>和「事件循环」页的关系：</strong>
          这里几乎全是微任务，没有 <code>setTimeout</code> 宏任务，所以不会出现「先 then 再
          timeout」那种跨队列对比；懵通常是因为<strong>多条链交错入队</strong>，不是规则变了。
        </p>

        <h3>记下来：按行模型 + 易混点</h3>
        <p>
          <strong>单条链 + 一直 return 普通值</strong>时，可以按「行」记：第 1 个{' '}
          <code>.then</code> ≈ 微任务第 1 行，第 2 个 <code>.then</code> ≈ 第 2 行……同步跑完后一行行往下。
        </p>
        <p>
          <strong>限制 1 — 多条链：</strong>
          A/B/C 是插着排的。B 的「第 2 行」不一定比 C 的「第 1 行」早；同一全局微任务队列，看谁先入队。
        </p>
        <p>
          <strong>限制 2 — return Promise（不是宏任务）：</strong>
          <code>return Promise.resolve(3)</code> 时，当前拍里的 log 会立刻打完，但下一环{' '}
          <code>.then</code> 要再多一拍<strong>微任务</strong>做解包。它和{' '}
          <code>.catch</code> 后面的 <code>.then</code> 是<strong>同一级</strong>；谁先入队谁先跑。若改成{' '}
          <code>return 3</code> 普通值，下一环通常会排得更靠前（往往快过 catch 后的 then）。
        </p>
        <p>
          <strong>throw：</strong>
          跳过中间成功 then，进 <code>.catch</code>；catch <code>return</code> 普通值后，后面 then
          又恢复成「按行续」。
        </p>

        <h3>面试要点</h3>
        <ul>
          <li>状态：pending → fulfilled / rejected，一经落地不可再改。</li>
          <li>
            <code>new Promise(fn)</code> 的 <code>fn</code> <strong>同步</strong>执行；
            <code>resolve</code> 之后注册的 <code>then</code> 仍异步微任务。
          </li>
          <li>
            <code>then</code> 返回普通值 → 下一 then 很快入队；返回 Promise →
            多一拍微任务解包（不是宏任务）；throw → 跳过中间成功 then，进 catch。
          </li>
          <li>
            多条链：同步阶段谁先 <code>.then</code>，谁的第一环微任务就更靠前；之后各链自己往队列尾巴续。
          </li>
        </ul>
      </div>
    </section>
  );
}
