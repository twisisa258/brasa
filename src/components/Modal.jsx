import { useId, useRef } from 'react';
import { createPortal } from 'react-dom';
import Icon from './Icon.jsx';
import { useFocusTrap } from '../hooks/index.js';

/* Item 13 — diálogo acessível (role=dialog, aria-modal, foco preso, Esc, devolve o foco) */
export default function Modal({ open, onClose, title, wide = false, children }) {
  const ref = useRef(null);
  const titleId = useId();
  useFocusTrap(ref, open, onClose);
  if (!open) return null;
  return createPortal(
    <div className="modal">
      <div className="modal-backdrop" onClick={onClose} />
      <section ref={ref} className={`modal-dialog ${wide ? 'is-wide' : ''}`} role="dialog" aria-modal="true" aria-labelledby={titleId} tabIndex={-1}>
        <button type="button" className="icon-btn modal-close" aria-label="Fechar" onClick={onClose}><Icon name="close" /></button>
        <h2 id={titleId}>{title}</h2>
        {children}
      </section>
    </div>,
    document.body
  );
}

export function ConfirmDialog({ open, title, message, confirmLabel = 'Confirmar', onConfirm, onCancel }) {
  return (
    <Modal open={open} onClose={onCancel} title={title}>
      <p className="t-body">{message}</p>
      <div className="cluster" style={{ marginTop: 'var(--sp-5)' }}>
        <button type="button" className="btn btn-danger" onClick={onConfirm}>{confirmLabel}</button>
        <button type="button" className="btn btn-ghost" onClick={onCancel} data-autofocus>Cancelar</button>
      </div>
    </Modal>
  );
}
