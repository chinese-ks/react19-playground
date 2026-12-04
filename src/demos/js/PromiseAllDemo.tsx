import { useState } from 'react';
import { promiseAll } from './promiseAll';

function delay<T>(ms: number, value: T): Promise<T> {
  return new Promise((resolve) => {
    setTimeout(() => resolve(value), ms);
  });
}

function delayReject(ms: number, reason: string): Promise<never> {
  return new Promise((_, reject) => {
    setTimeout(() => reject(new Error(reason)), ms);
  });
}

type CaseResult = { name: string; ok: boolean; detail: string };

async function runCases(): Promise<CaseResult[]> {
  const results: CaseResult[] = [];

  // 1. 空数组
  {
    const value = await promiseAll([]);
    results.push({
      name: '空数组 → []',
      ok: Array.isArray(value) && value.length === 0,
      detail: JSON.stringify(value),
    });
  }

  // 2. 顺序按入参，不按完成快慢
  {
    const value = await promiseAll([
      delay(60, '慢'),
      delay(10, '快'),
      Promise.resolve('立即'),
    ]);
    const ok = value.join(',') === '慢,快,立即';
    results.push({
      name: '结果顺序 = 入参顺序（不是完成顺序）',
      ok,
      detail: value.join(' → '),
    });
  }

  // 3. 混入普通值
  {
    const value = await promiseAll([1, Promise.resolve(2), 3]);
    results.push({
      name: '普通值也当成功（Promise.resolve 包一层）',
      ok: value.join(',') === '1,2,3',
      detail: JSON.stringify(value),
    });
  }

  // 4. fail-fast
  {
    const started = performance.now();
    try {
      await promiseAll([delay(80, 'A'), delayReject(20, '炸了'), delay(80, 'C')]);
      results.push({ name: '任一失败立刻 reject', ok: false, detail: '居然成功了' });
    } catch (error) {
      const ms = performance.now() - started;
      const message = error instanceof Error ? error.message : String(error);
      results.push({
        name: '任一失败立刻 reject（fail-fast）',
        ok: message === '炸了' && ms < 70,
        detail: `reason=${message}, 约 ${ms.toFixed(0)}ms（应远小于 80ms）`,
      });
    }
  }

  // 5. 和原生 Promise.all 对照一次
  {
    const ours = await promiseAll([delay(15, 'x'), delay(5, 'y')]);
    const native = await Promise.all([delay(15, 'x'), delay(5, 'y')]);
    results.push({
      name: '与原生 Promise.all 结果一致',
      ok: ours.join(',') === native.join(','),
      detail: `手写=${ours.join(',')} / 原生=${native.join(',')}`,
    });
  }

  return results;
}

export function PromiseAllDemo() {
  const [cases, setCases] = useState<CaseResult[]>([]);
  const [live, setLive] = useState('还没跑');

  async function demoLiveOrder() {
    setLive('进行中…');
    const finishOrder: string[] = [];
    const pSlow = delay(80, '慢').then((v) => {
      finishOrder.push(v);
      return v;
    });
    const pFast = delay(20, '快').then((v) => {
      finishOrder.push(v);
      return v;
    });
    const values = await promiseAll([pSlow, pFast]);
    setLive(
      `完成先后：${finishOrder.join(' → ')}；promiseAll 结果顺序：${values.join(' → ')}`,
    );
  }

  return (
    <section className="panel">
      <h2>手写 Promise.all</h2>
      <p className="lead">
        高频手写题：并发等待、结果按入参下标排、一个失败就整单失败。
      </p>

      <div className="stack">
        <div className="row">
          <button
            type="button"
            className="primary"
            onClick={() => {
              void runCases().then(setCases);
            }}
          >
            跑考点用例
          </button>
          <button type="button" onClick={() => void demoLiveOrder()}>
            看「完成顺序 vs 结果顺序」
          </button>
        </div>
        <p className="card">{live}</p>
        <ul className="clean">
          {cases.map((item) => (
            <li key={item.name}>
              {item.ok ? '✅' : '❌'} {item.name}
              <div className="muted">{item.detail}</div>
            </li>
          ))}
        </ul>
      </div>

      <div className="interview-block">
        <h3>可默写版本</h3>
        <pre>
          <code>{`function promiseAll(inputs) {
  return new Promise((resolve, reject) => {
    const list = Array.from(inputs);
    if (list.length === 0) {
      resolve([]);
      return;
    }
    const results = new Array(list.length);
    let completed = 0;
    let settled = false;

    list.forEach((item, index) => {
      Promise.resolve(item).then(
        (value) => {
          if (settled) return;
          results[index] = value;
          completed += 1;
          if (completed === list.length) {
            settled = true;
            resolve(results);
          }
        },
        (reason) => {
          if (settled) return;
          settled = true;
          reject(reason);
        },
      );
    });
  });
}`}</code>
        </pre>

        <h4>口述要点（面试官爱追问）</h4>
        <ol>
          <li>
            为什么要用 <code>results[index] = value</code>？——保证和下标对齐，谁先完成都行。
          </li>
          <li>
            为什么 <code>Promise.resolve(item)</code>？——兼容普通值和 thenable。
          </li>
          <li>
            空数组为什么直接 <code>resolve([])</code>？——没有任务可等，规范如此。
          </li>
          <li>
            和 <code>Promise.allSettled</code> 区别？——all 遇拒就拒；allSettled 等全部结束，每项带
            status。
          </li>
          <li>
            和 <code>Promise.race</code>？——race 只看第一个落地的（成功或失败）。
          </li>
        </ol>
        <p className="note">
          完整实现还要处理：非 iterable 入参抛 TypeError、已 settled 后忽略后续、稀疏数组等。面试现场写出上面核心逻辑通常够用。
        </p>
      </div>
    </section>
  );
}
