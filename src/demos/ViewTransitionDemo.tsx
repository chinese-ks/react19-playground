import {
  ViewTransition,
  addTransitionType,
  startTransition,
  useState,
} from 'react';

const pages = ['第一页', '第二页', '第三页'];

export function ViewTransitionDemo() {
  const [show, setShow] = useState(false);
  const [index, setIndex] = useState(0);

  function go(direction: 'next' | 'previous') {
    startTransition(() => {
      addTransitionType(direction);
      setIndex((current) => {
        if (direction === 'next') return (current + 1) % pages.length;
        return (current - 1 + pages.length) % pages.length;
      });
    });
  }

  return (
    <section className="panel">
      <h2>ViewTransition（19.3）</h2>
      <p className="lead">
        只有 Transition 更新才会动画。直接 setState 是紧急更新，不会触发。
      </p>
      <div className="stack">
        <div className="row">
          <button
            type="button"
            className="primary"
            onClick={() => startTransition(() => setShow((value) => !value))}
          >
            {show ? '收起详情' : '展开详情'}
          </button>
        </div>
        {show && (
          <ViewTransition>
            <article className="card">详情正文（enter / exit 交叉淡化）</article>
          </ViewTransition>
        )}

        <hr style={{ border: 0, borderTop: '1px solid #e5e7eb', margin: '8px 0' }} />

        <div className="row">
          <button type="button" onClick={() => go('previous')}>
            上一页
          </button>
          <button type="button" onClick={() => go('next')}>
            下一页
          </button>
        </div>
        <ViewTransition
          key={index}
          enter={{ default: 'none', next: 'from-right', previous: 'from-left' }}
          exit={{ default: 'none', next: 'to-left', previous: 'to-right' }}
        >
          <p className="card">{pages[index]}</p>
        </ViewTransition>
      </div>
      <p className="note">
        from-right / to-left 等是你在 CSS 里定义的 view-transition class，不是 React 内置动画名。
      </p>
    </section>
  );
}
