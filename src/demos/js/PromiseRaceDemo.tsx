import { useState } from 'react';
import { promiseRace } from './promiseRace';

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

  {
    const value = await promiseRace([delay(80, '慢'), delay(20, '快')]);
    results.push({
      name: '谁先成功用谁',
      ok: value === '快',
      detail: `得到：${value}`,
    });
  }

  {
    try {
      await promiseRace([delay(80, '慢成功'), delayReject(20, '先失败')]);
      results.push({ name: '谁先失败也算赢（整单 reject）', ok: false, detail: '居然成功了' });
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      results.push({
        name: '谁先失败也算赢（整单 reject）',
        ok: message === '先失败',
        detail: `reason=${message}`,
      });
    }
  }

  {
    const ours = await promiseRace([delay(30, 'a'), delay(10, 'b')]);
    const native = await Promise.race([delay(30, 'a'), delay(10, 'b')]);
    results.push({
      name: '与原生 Promise.race 一致',
      ok: ours === native,
      detail: `手写=${ours} / 原生=${native}`,
    });
  }

  return results;
}

export function PromiseRaceDemo() {
  const [cases, setCases] = useState<CaseResult[]>([]);
  const [live, setLive] = useState('还没跑');

  async function demoTimeoutPattern() {
    setLive('请求中（超过 100ms 会超时）…');
    try {
      const value = await promiseRace([
        delay(180, '接口数据'),
        delayReject(100, 'timeout'),
      ]);
      setLive(`成功：${value}`);
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      setLive(`失败：${message}（常用套路：请求 vs 超时计时器赛跑）`);
    }
  }

  return (
    <section className="panel">
      <h2>手写 Promise.race</h2>
      <p className="lead">
        race = 赛跑：多个 Promise 里<strong>最先结束</strong>的那个决定整单结果（成功或失败都算）。
        对比 all：all 要等全部成功；race 只看第一名。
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
          <button type="button" onClick={() => void demoTimeoutPattern()}>
            模拟「请求超时」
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
        <h3>一句话对比</h3>
        <table>
          <thead>
            <tr>
              <th>API</th>
              <th>成功条件</th>
              <th>失败条件</th>
              <th>典型用途</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>
                <code>Promise.all</code>
              </td>
              <td>全部 fulfilled</td>
              <td>任一 rejected</td>
              <td>并行拉齐多接口</td>
            </tr>
            <tr>
              <td>
                <code>Promise.race</code>
              </td>
              <td>第一个 settled 且成功</td>
              <td>第一个 settled 且失败</td>
              <td>超时控制、取最快镜像</td>
            </tr>
            <tr>
              <td>
                <code>Promise.allSettled</code>
              </td>
              <td>全部结束（不管成败）</td>
              <td>一般不整单 reject</td>
              <td>要知道每个的结果</td>
            </tr>
          </tbody>
        </table>

        <h4>可默写版本</h4>
        <pre>
          <code>{`function promiseRace(inputs) {
  return new Promise((resolve, reject) => {
    const list = Array.from(inputs);
    if (list.length === 0) return; // 原生：永远 pending

    let settled = false;
    list.forEach((item) => {
      Promise.resolve(item).then(
        (value) => {
          if (settled) return;
          settled = true;
          resolve(value);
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
        <p className="note">
          注意：输了的那边 Promise <strong>仍会继续跑完</strong>，只是结果被忽略。真正取消请求要靠
          AbortController，race 本身不会 abort。
        </p>
      </div>
    </section>
  );
}
