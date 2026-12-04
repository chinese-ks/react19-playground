import {
  Fragment,
  useLayoutEffect,
  useRef,
  useState,
  type FragmentInstance,
  type ReactNode,
} from 'react';

function InView({
  onChange,
  children,
}: {
  onChange: (visible: boolean) => void;
  children: ReactNode;
}) {
  const fragmentRef = useRef<FragmentInstance | null>(null);

  useLayoutEffect(() => {
    const instance = fragmentRef.current;
    if (!instance) return;

    const visible = new Set<Element>();
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) visible.add(entry.target);
        else visible.delete(entry.target);
      }
      onChange(visible.size > 0);
    });

    instance.observeUsing(observer);
    return () => instance.unobserveUsing(observer);
  }, [onChange]);

  return <Fragment ref={fragmentRef}>{children}</Fragment>;
}

export function FragmentRefInView() {
  const [isVisible, setIsVisible] = useState(false);

  return (
    <section className="panel">
      <h2>Fragment ref（19.3）</h2>
      <p className="lead">
        给 Fragment 挂 ref，对一组兄弟 DOM 做 focus / observer，不必多包一层 div。
      </p>
      <div className={isVisible ? 'page-visible stack' : 'stack'}>
        <p className="muted">目标区域是否在视口内：{isVisible ? '是' : '否'}</p>
        <div className="filler">向下滚动</div>
        <InView onChange={setIsVisible}>
          <div className="card">卡片 A</div>
          <div className="card">卡片 B</div>
        </InView>
        <div className="filler">向上滚动</div>
      </div>
    </section>
  );
}
