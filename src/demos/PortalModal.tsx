import { useEffect, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';

function Modal({
  open,
  onClose,
  children,
}: {
  open: boolean;
  onClose: () => void;
  children: ReactNode;
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  return createPortal(
    <div
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(15, 23, 42, 0.45)',
        display: 'grid',
        placeItems: 'center',
        zIndex: 50,
      }}
      onClick={onClose}
    >
      <div
        className="panel"
        style={{ width: 'min(420px, 92vw)', margin: 0 }}
        onClick={(event) => event.stopPropagation()}
      >
        {children}
      </div>
    </div>,
    document.body,
  );
}

export function PortalModal() {
  const [open, setOpen] = useState(false);

  return (
    <section className="panel">
      <h2>Portal：把弹层挂到 body</h2>
      <p className="lead">
        createPortal 让事件仍走 React 树，但 DOM 挂在别处，避开父级 overflow/z-index 限制。
      </p>
      <div
        className="card"
        style={{ overflow: 'hidden', height: 80, position: 'relative' }}
      >
        父容器 overflow:hidden。若不用 Portal，弹层会被裁切。
        <div style={{ marginTop: 8 }}>
          <button type="button" className="primary" onClick={() => setOpen(true)}>
            打开弹层
          </button>
        </div>
      </div>
      <Modal open={open} onClose={() => setOpen(false)}>
        <h2>Portal Modal</h2>
        <p className="lead">DOM 在 document.body 下，Esc 或点遮罩关闭。</p>
        <button type="button" onClick={() => setOpen(false)}>
          关闭
        </button>
      </Modal>
    </section>
  );
}
