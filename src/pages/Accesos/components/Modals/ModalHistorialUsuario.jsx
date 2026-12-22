import React, { useEffect, useState } from 'react';
import accesosService from '../../../../api/services/accesosService';

/** Cómo se lee cada acción anotada en la auditoría de accesos. */
const ACCIONES = {
  'ACCESOS.USUARIO.CREAR': 'Se creó el usuario',
  'ACCESOS.USUARIO.ACTUALIZAR': 'Se corrigieron sus datos',
  'ACCESOS.USUARIO.PASSWORD.RESTABLECER': 'Se restableció la contraseña',
  'ACCESOS.USUARIO.ESTADO.ACTUALIZAR': 'Cambió el estado',
  'ACCESOS.USUARIO.ROL.ASIGNAR': 'Se le dio un rol',
  'ACCESOS.USUARIO.ROL.REVOCAR': 'Se le quitó un rol',
  'ACCESOS.USUARIO.GALERIA.ASIGNAR': 'Se le dio una galería',
  'ACCESOS.USUARIO.GALERIA.REVOCAR': 'Se le quitó una galería',
  'ACCESOS.USUARIO.GALERIAS.REEMPLAZAR': 'Cambiaron sus galerías',
  'ACCESOS.USUARIO.SESIONES.CERRAR': 'Se cerraron sus sesiones',
  'ACCESOS.USUARIO.DESBLOQUEAR': 'Se desbloqueó la cuenta',
};

const fechaHora = (utc) => (utc
  ? new Date(String(utc).endsWith('Z') ? utc : `${utc}Z`).toLocaleString('es-PE', { dateStyle: 'short', timeStyle: 'short' })
  : '—');

/**
 * S-33 (auditoría multi-galería del 09/12/2026): los cambios de accesos de una persona — clave, rol, estado, galerías,
 * sesiones — con quién los hizo y cuándo. Lo ve el administrador de su galería, también si el cambio lo hizo un SuperAdmin.
 */
export default function ModalHistorialUsuario({ usuario, onClose }) {
  const [filas, setFilas] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!usuario) return;
    accesosService.getHistorialUsuario(usuario.usuarioId)
      .then((data) => setFilas(data || []))
      .catch((e) => setError(e?.message || 'No se pudo cargar el historial.'));
  }, [usuario]);

  if (!usuario) return null;
  const nombre = `${usuario.nombre || ''} ${usuario.apellido || ''}`.trim() || usuario.email;

  return (
    <div className="modal-backdrop-accesos">
      <div className="modal-dialog-accesos" style={{ maxWidth: 760 }}>
        <div className="modal-content-accesos">
          <div className="modal-header-accesos">
            <h5 className="modal-title">
              <i className="bi bi-clock-history me-2" />Historial de accesos · {nombre}
            </h5>
            <button className="btn-close" onClick={onClose} aria-label="Cerrar" />
          </div>

          <div className="modal-body-accesos">
            <p className="small text-muted mb-2">
              Cambios de clave, rol, estado, galerías y sesiones de esta persona, con quién los hizo. Lo más reciente arriba.
            </p>
            {error && (
              <div className="alert alert-danger py-2 small mb-0">
                <i className="bi bi-exclamation-triangle-fill me-1" />{error}
              </div>
            )}
            {!error && filas === null && <div className="small text-muted">Cargando…</div>}
            {!error && filas?.length === 0 && <div className="small text-muted">Todavía no hay cambios anotados.</div>}
            {!error && filas?.length > 0 && (
              <div className="table-responsive" style={{ maxHeight: 420 }}>
                <table className="table table-sm small align-middle mb-0">
                  <thead>
                    <tr><th>Cuándo</th><th>Qué</th><th>Quién</th><th>Detalle</th></tr>
                  </thead>
                  <tbody>
                    {filas.map((f) => (
                      <tr key={f.auditoriaSeguridadId}>
                        <td className="text-nowrap">{fechaHora(f.fechaUtc)}</td>
                        <td>{ACCIONES[f.accion] ?? f.accion}</td>
                        <td>{f.actorNombre || (f.actorUsuarioId ? `Usuario ${f.actorUsuarioId}` : 'El sistema')}</td>
                        <td className="text-muted" style={{ wordBreak: 'break-word' }}>{f.detalle || '—'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          <div className="modal-footer-accesos">
            <button className="btn btn-outline-secondary" onClick={onClose}>Cerrar</button>
          </div>
        </div>
      </div>
    </div>
  );
}
