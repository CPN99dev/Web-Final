// Các thành phần giao diện dùng chung: Toast, Modal, Field, Badge, Empty, Spinner
import React, { useEffect } from 'react';
import { X, CheckCircle2, AlertCircle, Info, Inbox, Loader2 } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { RES_STATUS } from '../../utils/formatters';

export const ToastContainer = () => {
  const { toasts, dismissToast } = useApp();
  const Icon = { success: CheckCircle2, error: AlertCircle, info: Info };
  return (
    <div className="toast-stack" role="status" aria-live="polite">
      {toasts.map((t) => {
        const I = Icon[t.type] || Info;
        return (
          <div key={t.id} className={`toast toast-${t.type}`}>
            <I size={18} />
            <span>{t.message}</span>
            <button className="icon-btn" onClick={() => dismissToast(t.id)} aria-label="Đóng"><X size={14} /></button>
          </div>
        );
      })}
    </div>
  );
};

export const Modal = ({ open, title, onClose, children, footer, size = 'md' }) => {
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === 'Escape' && onClose?.();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div className="modal-backdrop" onMouseDown={(e) => e.target === e.currentTarget && onClose?.()}>
      <div className={`modal modal-${size}`} role="dialog" aria-modal="true" aria-label={title}>
        <div className="modal-head">
          <h3>{title}</h3>
          <button className="icon-btn" onClick={onClose} aria-label="Đóng"><X size={18} /></button>
        </div>
        <div className="modal-body">{children}</div>
        {footer && <div className="modal-foot">{footer}</div>}
      </div>
    </div>
  );
};

export const ConfirmModal = ({ open, title, message, confirmText = 'Xác nhận', danger, onConfirm, onClose, busy, children }) => (
  <Modal open={open} title={title} onClose={onClose} size="sm"
    footer={<>
      <button className="btn btn-ghost" onClick={onClose} disabled={busy}>Huỷ bỏ</button>
      <button className={`btn ${danger ? 'btn-danger' : 'btn-primary'}`} onClick={onConfirm} disabled={busy}>
        {busy && <Loader2 size={16} className="spin" />} {confirmText}
      </button>
    </>}>
    <p className="muted">{message}</p>
    {children}
  </Modal>
);

// Ô nhập kèm nhãn và thông báo lỗi
export const Field = ({ label, error, hint, required, children }) => (
  <label className={`field ${error ? 'has-error' : ''}`}>
    {label && <span className="field-label">{label}{required && <b className="req">*</b>}</span>}
    {children}
    {error ? <span className="field-error">{error}</span> : hint ? <span className="field-hint">{hint}</span> : null}
  </label>
);

export const Badge = ({ tone = 'gray', children }) => <span className={`badge badge-${tone}`}>{children}</span>;

export const StatusBadge = ({ status }) => {
  const s = RES_STATUS[status] || { label: status, tone: 'gray' };
  return <Badge tone={s.tone}>{s.label}</Badge>;
};

export const Empty = ({ icon: I = Inbox, title, text, action }) => (
  <div className="empty">
    <I size={40} strokeWidth={1.5} />
    <h4>{title}</h4>
    {text && <p>{text}</p>}
    {action}
  </div>
);

export const Spinner = ({ text = 'Đang tải...' }) => (
  <div className="spinner-wrap"><Loader2 className="spin" size={22} /> {text}</div>
);

export const PageHeader = ({ title, subtitle, actions }) => (
  <div className="page-header">
    <div>
      <h1>{title}</h1>
      {subtitle && <p className="muted">{subtitle}</p>}
    </div>
    {actions && <div className="page-actions">{actions}</div>}
  </div>
);
