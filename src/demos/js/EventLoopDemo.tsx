import { useState } from 'react';

/** 连续等待 n 轮 0ms 宏任务，用来收齐嵌套 setTimeout */
function flushMacrotasks(times: number): Promise<void> {
  let chain = Promise.resolve();
  for (let i = 0; i < times; i++) {
    chain = chain.then(
      () =>
        new Promise<void>((resolve) => {
          setTimeout(resolve, 0);
        }),
    );
  }
  return chain;
}

function runSyncSnapshot(): string[] {
  const logs: string[] = [];
  const log = (msg: string) => logs.push(msg);

  log('1 sync');
  setTimeout(() => log('（还在队列里，同步函数看不到）'), 0);
  Promise.resolve().then(() => log('（微任务也还没跑）'));
  log('1b sync end');
  return logs;
}

/** 基础：同步 + then + timeout(0) */
async function runBasic(): Promise<string[]> {
  const logs: string[] = [];
  const log = (msg: string) => logs.push(msg);

  log('1 sync');
  setTimeout(() => log('4 timeout(0)'), 0);
  Promise.resolve()
    .then(() => log('2 then'))
    .then(() => log('3 then 链'));
  log('1b sync end');

  await flushMacrotasks(2);
  return [...logs];
}

/**
 * 进阶：
 * - then 里 return 新 Promise（会插入微任务，拖住外层下一环 then）
 * - then 里再 setTimeout
 * - setTimeout 里再 Promise.then
 */
async function runNested(): Promise<string[]> {
  const logs: string[] = [];
  const log = (msg: string) => logs.push(msg);

  log('1 sync');

  setTimeout(() => {
    log('5 timeout（同步阶段预约）');
    Promise.resolve().then(() => {
      log('6 timeout 里的 then ← 本轮宏任务后的微任务');
    });
  }, 0);

  Promise.resolve()
    .then(() => {
      log('2 then');
      // 返回 Promise：下一环 then 要等它；它的 then 先作为微任务执行
      return Promise.resolve().then(() => {
        log('3 then 里 return 的 Promise 的 then');
      });
    })
    .then(() => {
      log('4 外层下一环 then（等 3 完成后）');
      setTimeout(() => {
        log('7 then 里预约的 timeout');
        Promise.resolve().then(() => {
          log('8 其中的 then');
        });
      }, 0);
    });

  log('1b sync end');

  await flushMacrotasks(4);
  return [...logs];
}

/** 再加 async/await，和 then 对照 */
async function runWithAsyncAwait(): Promise<string[]> {
  const logs: string[] = [];
  const log = (msg: string) => logs.push(msg);

  log('1 sync');

  setTimeout(() => {
    log('6 timeout');
    void Promise.resolve().then(() => log('7 timeout 内 then'));
  }, 0);

  void (async () => {
    log('2 async 函数同步开头');
    await Promise.resolve();
    log('4 await 之后（微任务）');
    await Promise.resolve();
    log('5 第二个 await 之后');
  })();

  Promise.resolve().then(() => log('3 普通 then（和 await 后代码同一类微任务）'));

  log('1b sync end');

  await flushMacrotasks(3);
  return [...logs];
}

const expectedNested = [
  '1 sync',
  '1b sync end',
  '2 then',
  '3 then 里 return 的 Promise 的 then',
  '4 外层下一环 then（等 3 完成后）',
  '5 timeout（同步阶段预约）',
  '6 timeout 里的 then ← 本轮宏任务后的微任务',
  '7 then 里预约的 timeout',
  '8 其中的 then',
];

export function EventLoopDemo() {
  const [logs, setLogs] = useState<string[]>([]);
  const [mode, setMode] = useState('尚未运行');

  return (
    <section className="panel">
      <h2>事件循环：setTimeout vs Promise.then</h2>
      <p className="lead">
        同步 → 清空微任务 → 一个宏任务 → 再清空微任务 → … 在 then / timeout
        里继续套，只是往对应队列里再塞任务。
      </p>
      <div className="stack">
        <div className="row">
          <button
            type="button"
            onClick={() => {
              setMode('同步瞬间');
              setLogs(runSyncSnapshot());
            }}
          >
            只看同步瞬间
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('基础题');
              void runBasic().then(setLogs);
            }}
          >
            基础题
          </button>
          <button
            type="button"
            className="primary"
            onClick={() => {
              setMode('嵌套进阶');
              void runNested().then(setLogs);
            }}
          >
            嵌套进阶（then↔Promise↔timeout）
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('async/await');
              void runWithAsyncAwait().then(setLogs);
            }}
          >
            加上 async/await
          </button>
        </div>
        <p className="muted">当前：{mode}</p>
        <ol className="clean">
          {logs.map((line,) => (
            <li key={`${line}`}>
              {line}
            </li>
          ))}
        </ol>
      </div>

      <div className="interview-block">
        <h3>面试要点</h3>

        <h4>同步 vs 异步（先分清这两层）</h4>
        <p>
          <strong>同步：</strong>
          调用之后，引擎顺着往下跑，这一行的活当场做完（或当场抛错），调用栈弹出再继续下一行。例如{' '}
          <code>console.log</code>、普通函数、对象赋值、以及{' '}
          <code>async</code> 函数里<strong>第一个 await 之前</strong>的代码。
        </p>
        <p>
          <strong>异步：</strong>
          你发起一件「以后才有结果」的事，当前调用栈先跑完别的；结果出来后，回调被放进任务队列，等合适时机再执行。例如{' '}
          <code>setTimeout</code>、<code>fetch</code>、<code>Promise.then</code>、
          <code>await</code> 之后的续跑。
        </p>
        <p>
          注意：<code>new Promise((resolve) =&gt; {'{ ... }'})</code> 里的{' '}
          <code>executor</code> 是<strong>同步</strong>执行的；异步的是后面的{' '}
          <code>.then</code> / 等 resolve 之后才排上的回调。
        </p>
        <pre>
          <code>{`console.log('A');              // 同步
setTimeout(() => console.log('C'), 0); // 异步：预约宏任务
Promise.resolve().then(() => console.log('B')); // 异步：预约微任务
console.log('A2');             // 同步
// A → A2 → B → C`}</code>
        </pre>

        <h4>宏任务 vs 微任务（异步里再分两队）</h4>
        <p>
          异步回调不是「一股脑乱序」，浏览器（面试默认模型）大致有两队队列：
        </p>
        <table>
          <thead>
            <tr>
              <th></th>
              <th>宏任务 macrotask</th>
              <th>微任务 microtask</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>常见来源</td>
              <td>
                <code>setTimeout</code> / <code>setInterval</code>、UI 渲染、I/O、
                <code>MessageChannel</code>…
              </td>
              <td>
                <code>Promise.then/catch/finally</code>、<code>queueMicrotask</code>、
                <code>MutationObserver</code>、
                <strong>await 之后的续跑</strong>
              </td>
            </tr>
            <tr>
              <td>调度特点</td>
              <td>一次只取<strong>一个</strong>宏任务来跑</td>
              <td>
                每次机会要把队列<strong>清空</strong>（跑的过程中新产生的微任务也要接着跑完）
              </td>
            </tr>
            <tr>
              <td>和另一队的关系</td>
              <td>跑完一个宏任务后，先清微任务，再考虑下一个宏任务</td>
              <td>优先级高于已排队的 <code>setTimeout(0)</code></td>
            </tr>
          </tbody>
        </table>
        <p>
          口诀：<strong>同步跑完 → 微任务清光 → 一个宏任务 → 微任务清光 → 下一个宏任务…</strong>
        </p>
        <p>
          所以 <code>setTimeout(fn, 0)</code> 不是「立刻」，只是「尽快进宏任务队列」；它一定排在本轮同步和「已经/正在清空的」微任务后面。
        </p>

        <h4>和 async/await 怎么对上号</h4>
        <table>
          <thead>
            <tr>
              <th>写法</th>
              <th>属于</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>
                调用 <code>async</code> 函数，到第一个 <code>await</code> 之前
              </td>
              <td>同步</td>
            </tr>
            <tr>
              <td>
                <code>await</code> 右边的 Promise 若已 resolved，续跑回调
              </td>
              <td>微任务（和 <code>.then</code> 同类）</td>
            </tr>
            <tr>
              <td>
                <code>async</code> 函数的返回值
              </td>
              <td>一个 Promise（给外面继续 await/then）</td>
            </tr>
            <tr>
              <td>
                <code>setTimeout</code> / 大部分 DOM 事件回调
              </td>
              <td>宏任务（事件略复杂，面试常按宏任务记）</td>
            </tr>
          </tbody>
        </table>
        <p>
          两个微任务谁先：看<strong>谁先入队</strong>。本页若先{' '}
          <code>await</code> 再写 <code>.then</code>，往往 await 续跑在前；对调书写顺序，结果就对调（你刚验证过的 3/4）。
        </p>

        <h4>排队规则（永远这三步循环）</h4>
        <ol>
          <li>跑完当前同步代码（或当前这个宏任务回调）</li>
          <li>
            <strong>清空</strong>微任务队列（期间新产生的微任务也要接着清）
          </li>
          <li>取出<strong>一个</strong>宏任务执行，然后回到 2</li>
        </ol>

        <h4>嵌套时怎么想</h4>
        <table>
          <thead>
            <tr>
              <th>你在哪儿写的</th>
              <th>新任务进哪</th>
              <th>什么时候跑</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>
                <code>then</code> 里 <code>return Promise.resolve().then(...)</code>
              </td>
              <td>微任务</td>
              <td>
                插在当前微任务清空过程中；外层下一个 <code>then</code> 要等这个
                Promise 落地
              </td>
            </tr>
            <tr>
              <td>
                <code>then</code> 里 <code>setTimeout(0)</code>
              </td>
              <td>宏任务</td>
              <td>等当前微任务清完，再和其他 timeout 按预约顺序排</td>
            </tr>
            <tr>
              <td>
                <code>setTimeout</code> 里再 <code>.then</code>
              </td>
              <td>微任务</td>
              <td>
                <strong>这个 timeout 回调跑完后</strong>立刻清微任务，早于下一个
                timeout
              </td>
            </tr>
          </tbody>
        </table>

        <h4>嵌套进阶题源码与答案</h4>
        <pre>
          <code>{`console.log('1 sync');

setTimeout(() => {
  console.log('5 timeout');
  Promise.resolve().then(() => console.log('6 timeout 里的 then'));
}, 0);

Promise.resolve()
  .then(() => {
    console.log('2 then');
    return Promise.resolve().then(() => console.log('3 内层 then'));
  })
  .then(() => {
    console.log('4 外层 then');
    setTimeout(() => {
      console.log('7 then 里的 timeout');
      Promise.resolve().then(() => console.log('8'));
    }, 0);
  });

console.log('1b sync end');

// 1 → 1b → 2 → 3 → 4 → 5 → 6 → 7 → 8`}</code>
        </pre>
        <p>
          逐步：同步约好 timeout-5；微任务跑 2→3→4（4 里约好 timeout-7）；宏任务 5
          跑完立刻微任务 6；再宏任务 7，再微任务 8。
        </p>
        <p className="muted">本页按钮期望顺序：{expectedNested.join(' → ')}</p>

        <h4>async/await 记法（容易混）</h4>
        <p>
          <strong>async 函数不等于微任务。</strong>
          调用 <code>async () =&gt; {'{...}'}</code> 时，从开头一直到第一个{' '}
          <code>await</code>，都是<strong>同步</strong>执行的；返回值是一个 Promise。
        </p>
        <p>
          <strong>微任务的是「await 后面的代码」。 </strong>
          <code>await Promise.resolve()</code> 近似于：
        </p>
        <pre>
          <code>{`Promise.resolve().then(() => {
  // await 后面的代码在这里
});`}</code>
        </pre>
        <p>本页「加上 async/await」按钮的<strong>实际</strong>顺序（以引擎为准）：</p>
        <pre>
          <code>{`1 sync
2 async 函数同步开头     ← 同步（还没 await）
1b sync end              ← 同步
4 await 之后             ← 微任务（先入队）
3 普通 then              ← 微任务（后入队，所以在 4 后面）
5 第二个 await 之后      ← 微任务（4 跑到第二个 await 时新入队）
6 timeout                ← 宏任务
7 timeout 内 then`}</code>
        </pre>
        <p>
          <strong>为什么是 4 再 3，不是 3 再 4？</strong>
          同步执行到 <code>await Promise.resolve()</code> 时，立刻把「await
          后面的续跑」推进微任务队列；这发生在后面那行{' '}
          <code>Promise.resolve().then(...3)</code> <strong>之前</strong>。先入队先执行，所以{' '}
          <code>4 → 3</code>。跑 <code>4</code> 时又碰到第二个 <code>await</code>，再把{' '}
          <code>5</code> 入队，于是变成 <code>4 → 3 → 5</code>。
        </p>
        <p>
          口诀仍是：别说「async 是微任务」；说「<strong>await 之后续跑</strong>走微任务」。至于它和别的{' '}
          <code>.then</code> 谁先谁后，看<strong>谁先被放进微任务队列</strong>（和源码书写/调用顺序有关）。老引擎曾对
          await 多插一拍微任务，可能出现 then 在 await 续跑前，面试以当前浏览器/Node 实测 +
          「入队顺序」解释即可。
        </p>

        <p className="note">
          以前演示若在第一个 timeout 里就结束收集，嵌套出来的后面几条会「消失」。现在用多轮{' '}
          <code>flushMacrotasks</code> 收齐。自己在控制台 <code>console.log</code>{' '}
          验证最稳。
        </p>
      </div>
    </section>
  );
}
