export function DocumentMetadata() {
  return (
    <section className="panel">
      <h2>文档元数据提升</h2>
      <p className="lead">
        组件里直接写 title / meta，React DOM 会提升到 head 并去重。看浏览器标签页标题。
      </p>
      <title>React 19 Playground · Metadata</title>
      <meta name="description" content="React 19 interview demos" />
      <div className="card">
        当前组件渲染了 {`<title>`} 和 {`<meta name="description">`}。
      </div>
      <p className="note">
        切到别的示例后，标题可能会被重置成 index.html 里的默认值，取决于是否还有别的组件在渲染
        title。
      </p>
    </section>
  );
}
