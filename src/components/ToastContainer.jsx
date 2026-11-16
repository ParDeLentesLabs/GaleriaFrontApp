import React from 'react';
import { useToast } from '../context/ToastContext';

const ICON = {
  success: 'bi-check-circle-fill',
  danger:  'bi-x-circle-fill',
  warning: 'bi-exclamation-triangle-fill',
  info:    'bi-info-circle-fill',
};

const BG = {
  success: 'bg-success',
  danger:  'bg-danger',
  warning: 'bg-warning',
  info:    'bg-info',
};

const TEXT = {
  success: 'text-white',
  danger:  'text-white',
  warning: 'text-dark',
  info:    'text-dark',
};

export default function ToastContainer() {
  const { toasts, dismiss } = useToast();
  if (!toasts.length) return null;

  return (
    <div
      className="position-fixed bottom-0 end-0 p-3"
      style={{ zIndex: 1095, pointerEvents: 'none' }}
    >
      {toasts.map(t => (
        <div
          key={t.id}
          className={`toast show align-items-center border-0 rounded-3 shadow mb-2 ${BG[t.type] ?? BG.info} ${TEXT[t.type] ?? 'text-white'}`}
          style={{ minWidth: '280px', maxWidth: '380px', pointerEvents: 'auto', animation: 'fadeInUp .2s ease' }}
          role="alert"
        >
          <div className="d-flex">
            <div className="toast-body d-flex align-items-center gap-2 fw-semibold" style={{ fontSize: '0.875rem' }}>
              <i className={`bi ${ICON[t.type] ?? ICON.info} flex-shrink-0`} style={{ fontSize: '1rem' }} />
              <span>{t.message}</span>
            </div>
            <button
              type="button"
              className={`btn-close me-2 m-auto ${TEXT[t.type] === 'text-white' ? 'btn-close-white' : ''}`}
              onClick={() => dismiss(t.id)}
              aria-label="Cerrar"
            />
          </div>
        </div>
      ))}
    </div>
  );
}
