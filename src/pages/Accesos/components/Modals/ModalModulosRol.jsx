import React, { useEffect, useMemo, useRef, useState } from 'react';
import { SectionSpinner } from '../../../../components/Spinner';

function buildTree(modulos) {
  const roots = modulos.filter((m) => !m.parentModuloId);
  const byParent = {};
  modulos.forEach((m) => {
    if (m.parentModuloId) {
      if (!byParent[m.parentModuloId]) byParent[m.parentModuloId] = [];
      byParent[m.parentModuloId].push(m);
    }
  });
  return roots.map((r) => ({ ...r, hijos: byParent[r.moduloId] || [] }));
}

function GroupSection({ grupo, selectedModuloIds, onToggle }) {
  const [open, setOpen] = useState(true);

  // Tiendas y Contratos son pantallas propias sin submodulos: su casilla activa el
  // modulo en si, no un grupo. Antes estaba deshabilitada y no habia forma de darles
  // o quitarles acceso a un rol desde esta pantalla.
  const sinHijos = grupo.hijos.length === 0;

  const allChecked = sinHijos
    ? selectedModuloIds.includes(grupo.moduloId)
    : grupo.hijos.every((h) => selectedModuloIds.includes(h.moduloId));
  const someChecked = sinHijos ? false : grupo.hijos.some((h) => selectedModuloIds.includes(h.moduloId));

  const handleToggleAll = (checked) => {
    if (sinHijos) {
      onToggle(grupo.moduloId, checked);
      return;
    }
    grupo.hijos.forEach((h) => onToggle(h.moduloId, checked));
  };

  return (
    <div className="mb-3">
      <div
        className="d-flex align-items-center gap-2 px-2 py-1 rounded"
        style={{ background: '#f0f4f8', cursor: 'pointer', userSelect: 'none' }}
        onClick={() => setOpen((v) => !v)}
      >
        <input
          type="checkbox"
          className="form-check-input mt-0"
          checked={allChecked}
          ref={(el) => { if (el) el.indeterminate = !allChecked && someChecked; }}
          onChange={(e) => { e.stopPropagation(); handleToggleAll(e.target.checked); }}
          onClick={(e) => e.stopPropagation()}
          title={sinHijos
            ? (allChecked ? 'Quitar acceso a este módulo' : 'Dar acceso a este módulo')
            : (allChecked ? 'Quitar todos' : 'Seleccionar todos')}
        />
        <i className={`bi ${grupo.icono || 'bi-folder'} text-primary`} />
        <span className="fw-semibold small text-dark flex-grow-1">{grupo.nombre}</span>
        {grupo.hijos.length > 0 && (
          <span className="badge bg-secondary rounded-pill" style={{ fontSize: '0.65rem' }}>
            {grupo.hijos.filter((h) => selectedModuloIds.includes(h.moduloId)).length}/{grupo.hijos.length}
          </span>
        )}
        <i className={`bi ${open ? 'bi-chevron-up' : 'bi-chevron-down'} text-muted`} style={{ fontSize: '0.75rem' }} />
      </div>

      {open && grupo.hijos.length > 0 && (
        <div className="ps-4 pt-1">
          {grupo.hijos.map((hijo) => (
            <div key={hijo.moduloId} className="form-check py-1 border-bottom" style={{ borderColor: '#f0f0f0' }}>
              <input
                className="form-check-input"
                type="checkbox"
                id={`mod-${hijo.moduloId}`}
                checked={selectedModuloIds.includes(hijo.moduloId)}
                onChange={(e) => onToggle(hijo.moduloId, e.target.checked)}
              />
              <label className="form-check-label small" htmlFor={`mod-${hijo.moduloId}`}>
                <i className={`bi ${hijo.icono || 'bi-dot'} me-1 text-muted`} />
                {hijo.nombre}
              </label>
            </div>
          ))}
        </div>
      )}

      {open && sinHijos && (
        <div className="ps-4 pt-1 text-muted small">
          Pantalla única, sin submódulos. Se activa con la casilla de arriba.
        </div>
      )}
    </div>
  );
}

export default function ModalModulosRol({
  showModulosRolModal, currentRolModulos, closeModulosRolModal, savingModulosRol,
  loadingModulosRolModal, catalogoModulos, selectedModuloIds, handleToggleModuloRol,
  handleGuardarModulosRol,
}) {
  // Hooks siempre antes de cualquier early return
  const initialCountRef = useRef(null);
  const initialCountLockedRef = useRef(false);
  const [confirmPending, setConfirmPending] = useState(false);

  const tree = useMemo(() => buildTree(catalogoModulos), [catalogoModulos]);

  // Resetea cuando el modal abre/cierra
  useEffect(() => {
    if (showModulosRolModal) {
      initialCountRef.current = null;
      initialCountLockedRef.current = false;
      setConfirmPending(false);
    } else {
      initialCountRef.current = null;
      initialCountLockedRef.current = false;
    }
  }, [showModulosRolModal]);

  // Captura el conteo inicial una sola vez: cuando la carga del backend termina
  useEffect(() => {
    if (showModulosRolModal && !loadingModulosRolModal && !initialCountLockedRef.current) {
      initialCountRef.current = selectedModuloIds.length;
      initialCountLockedRef.current = true;
    }
  }, [showModulosRolModal, loadingModulosRolModal, selectedModuloIds]);

  if (!showModulosRolModal) return null;

  const isSuperAdmin = currentRolModulos?.name === 'SuperAdmin';

  const totalDisponibles   = catalogoModulos.filter((m) => m.parentModuloId).length;
  const totalSeleccionados = selectedModuloIds.filter((id) =>
    catalogoModulos.some((m) => m.moduloId === id && m.parentModuloId)
  ).length;

  const initialCount = initialCountRef.current ?? totalSeleccionados;
  const removingCount = Math.max(0, initialCount - totalSeleccionados);
  const isDestructive = removingCount > 0 && initialCount > 0;

  const handleSaveClick = () => {
    if (isDestructive && !confirmPending) {
      setConfirmPending(true);
      return;
    }
    setConfirmPending(false);
    handleGuardarModulosRol();
  };

  const handleCancelConfirm = () => setConfirmPending(false);

  return (
    <div
      className="modal show d-block"
      tabIndex="-1"
      style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}
      onClick={(e) => { if (e.target === e.currentTarget && !savingModulosRol) closeModulosRolModal(); }}
    >
      <div className="modal-dialog modal-lg modal-dialog-scrollable modal-dialog-centered">
        <div className="modal-content">

          <div className="modal-header py-2 bg-primary text-white">
            <div>
              <h6 className="modal-title mb-0 fw-semibold">
                <i className="bi bi-shield-lock me-2" />
                Módulos visibles — {currentRolModulos?.name || '—'}
              </h6>
              {currentRolModulos?.description && (
                <small className="opacity-75">{currentRolModulos.description}</small>
              )}
            </div>
            <button className="btn-close btn-close-white" onClick={closeModulosRolModal} disabled={savingModulosRol} />
          </div>

          <div className="modal-body" style={{ maxHeight: '65vh', overflowY: 'auto' }}>
            {loadingModulosRolModal ? (
              <SectionSpinner />
            ) : isSuperAdmin ? (
              <div className="text-center py-4">
                <i className="bi bi-shield-fill-check fs-1 text-danger" />
                <p className="mt-2 fw-semibold">SuperAdmin tiene acceso global</p>
                <p className="text-muted small">Todos los módulos actuales y futuros son visibles automáticamente. No se puede restringir.</p>
              </div>
            ) : (
              <>
                <div className="d-flex align-items-center justify-content-between mb-3 px-1">
                  <span className="small text-muted">
                    <strong className="text-primary">{totalSeleccionados}</strong> de {totalDisponibles} submódulos habilitados
                  </span>
                  <div className="d-flex gap-2">
                    <button
                      className="btn btn-outline-success btn-sm py-0"
                      onClick={() => catalogoModulos.forEach((m) => { if (m.parentModuloId) handleToggleModuloRol(m.moduloId, true); })}
                    >
                      <i className="bi bi-check-all me-1" />Todos
                    </button>
                    <button
                      className="btn btn-outline-secondary btn-sm py-0"
                      onClick={() => catalogoModulos.forEach((m) => { if (m.parentModuloId) handleToggleModuloRol(m.moduloId, false); })}
                    >
                      <i className="bi bi-x-lg me-1" />Ninguno
                    </button>
                  </div>
                </div>

                {tree.map((grupo) => (
                  <GroupSection
                    key={grupo.moduloId}
                    grupo={grupo}
                    selectedModuloIds={selectedModuloIds}
                    onToggle={handleToggleModuloRol}
                  />
                ))}
              </>
            )}
          </div>

          {/* Zona de confirmación destructiva */}
          {confirmPending && (
            <div className="px-3 py-2 border-top" style={{ background: '#fff8e1' }}>
              <div className="d-flex align-items-start gap-2" style={{ fontSize: '0.82rem' }}>
                <i className="bi bi-exclamation-triangle-fill text-warning flex-shrink-0 mt-1" />
                <span>
                  Estás quitando <strong>{removingCount} módulo{removingCount !== 1 ? 's' : ''}</strong> de este rol.
                  Los usuarios con <strong>{currentRolModulos?.name}</strong> perderán acceso a esas secciones inmediatamente.
                  ¿Confirmar el cambio?
                </span>
              </div>
              <div className="d-flex gap-2 mt-2">
                <button className="btn btn-warning btn-sm" onClick={handleSaveClick} disabled={savingModulosRol}>
                  {savingModulosRol
                    ? <><span className="spinner-border spinner-border-sm me-1" />Guardando...</>
                    : <><i className="bi bi-save me-1" />Sí, confirmar</>}
                </button>
                <button className="btn btn-outline-secondary btn-sm" onClick={handleCancelConfirm}>
                  Cancelar
                </button>
              </div>
            </div>
          )}

          <div className="modal-footer py-2">
            <button className="btn btn-secondary btn-sm" onClick={closeModulosRolModal} disabled={savingModulosRol}>
              Cancelar
            </button>
            {!isSuperAdmin && !confirmPending && (
              <button
                className="btn btn-primary btn-sm"
                onClick={handleSaveClick}
                disabled={loadingModulosRolModal || savingModulosRol}
              >
                {savingModulosRol
                  ? <><span className="spinner-border spinner-border-sm me-1" />Guardando...</>
                  : <><i className="bi bi-save me-1" />Guardar</>}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
