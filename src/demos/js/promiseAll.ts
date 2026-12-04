/**
 * 面试手写 Promise.all（行为对齐常见考点，非完整规范 polyfill）
 *
 * 要点：
 * 1. 入参是可迭代（这里按数组讲）
 * 2. 全部 fulfilled 时，结果数组顺序与入参一致（不是完成先后）
 * 3. 任一 rejected，立刻以该原因 reject（fail-fast）
 * 4. 空数组 → 立刻 resolve []
 * 5. 非 thenable 的值当作已成功（Promise.resolve 包一层）
 */
export function promiseAll<T>(inputs: Array<T | PromiseLike<T>>): Promise<T[]> {
  return new Promise((resolve, reject) => {
    const list = Array.from(inputs);
    const total = list.length;
    if (total === 0) {
      resolve([]);
      return;
    }

    const results: T[] = new Array(total);
    let completed = 0;
    let settled = false;

    list.forEach((item, index) => {
      Promise.resolve(item).then(
        (value) => {
          if (settled) return;
          results[index] = value;
          completed += 1;
          if (completed === total) {
            settled = true;
            resolve(results);
          }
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
