import { useOptimistic, useState } from 'react';

type Comment = { id: string; text: string; pending?: boolean };

function fakeSave(text: string) {
  return new Promise<void>((resolve, reject) => {
    setTimeout(() => {
      if (text.includes('失败')) reject(new Error('保存失败'));
      else resolve();
    }, 800);
  });
}

export function OptimisticComments() {
  const [comments, setComments] = useState<Comment[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [optimisticComments, addOptimistic] = useOptimistic(
    comments,
    (current, text: string) => [
      ...current,
      { id: `tmp-${crypto.randomUUID()}`, text, pending: true },
    ],
  );

  async function submit(formData: FormData) {
    const text = String(formData.get('text') ?? '').trim();
    if (!text) return;
    setError(null);
    addOptimistic(text);
    try {
      await fakeSave(text);
      setComments((current) => [...current, { id: crypto.randomUUID(), text }]);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : '保存失败');
    }
  }

  return (
    <section className="panel">
      <h2>5. useOptimistic：乐观更新评论</h2>
      <p className="lead">
        提交后立刻出现半透明评论。内容包含「失败」会回滚并显示错误。
      </p>
      <div className="stack">
        <ul className="clean">
          {optimisticComments.map((comment) => (
            <li key={comment.id} style={{ opacity: comment.pending ? 0.5 : 1 }}>
              {comment.text}
              {comment.pending ? '（发送中）' : ''}
            </li>
          ))}
        </ul>
        <form action={submit} className="row">
          <input name="text" placeholder="试试输入：你好 / 失败" style={{ flex: 1 }} />
          <button className="primary" type="submit">
            发送
          </button>
        </form>
        {error && <p className="error">{error}</p>}
      </div>
      <p className="note">
        useOptimistic 的 setter 必须写在 Action 里。form action 接收的异步函数天然就是 Action。
      </p>
    </section>
  );
}
