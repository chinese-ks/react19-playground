/**
 * 面试手写 Promise.race
 *
 * 要点：谁先 settled（成功或失败）就采用谁的结果；其它的随后落地会被忽略。
 */
export function promiseRace<T>(inputs: Array<T | PromiseLike<T>>): Promise<T> {
  return new Promise((resolve, reject) => {
    const list = Array.from(inputs);
    // 空数组：原生会永远 pending；面试里提一句即可
    if (list.length === 0) return;

    let settled = false;
    list.forEach((item) => {
      Promise.resolve(item).then(
        (value) => {
          if (settled) return;
          settled = true;
          resolve(value);
        },
        (reason: unknown) => {
          if (settled) return;
          settled = true;
          reject(reason);
        },
      );
    });
  });
}
