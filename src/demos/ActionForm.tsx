import { useActionState } from 'react';
import { useFormStatus } from 'react-dom';

type LoginState = { error: string | null; ok: boolean };

async function login(_previous: LoginState, formData: FormData): Promise<LoginState> {
  const email = String(formData.get('email') ?? '');
  const password = String(formData.get('password') ?? '');
  await new Promise((resolve) => setTimeout(resolve, 700));
  if (!email.includes('@')) return { error: '邮箱格式不对', ok: false };
  if (password.length < 8) return { error: '密码至少 8 位', ok: false };
  return { error: null, ok: true };
}

function SubmitButton() {
  const { pending, data } = useFormStatus();
  return (
    <button className="primary" type="submit" disabled={pending}>
      {pending ? `正在提交 ${String(data?.get('email') ?? '')}` : '登录'}
    </button>
  );
}

export function ActionForm() {
  const [state, submit, isPending] = useActionState(login, {
    error: null,
    ok: false,
  });

  return (
    <section className="panel">
      <h2>useActionState + useFormStatus</h2>
      <p className="lead">
        form 的 action 可以是函数。useFormStatus 必须写在 form 内部的子组件里。
      </p>
      <form action={submit} className="stack">
        <input name="email" type="email" placeholder="email@example.com" required />
        <input name="password" type="password" placeholder="至少 8 位" required />
        <SubmitButton />
        {isPending && <p className="muted">表单提交中…</p>}
        {state.error && <p className="error">{state.error}</p>}
        {state.ok && <p>登录成功（本地模拟）</p>}
      </form>
      <p className="note warn">
        真正的 Server Action（'use server'）需要 Next.js 等框架。这里是浏览器里跑的异步
        Action，用来体验 pending / state API。
      </p>
    </section>
  );
}
