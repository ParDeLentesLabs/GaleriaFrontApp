import React, { useMemo, useState } from 'react';
import { formatDate } from '../utils';

const PAGE_SIZE_AUDIT = 20;

// Ingresos a la aplicación: los anota la API desde el 02/10/2026 (AuthService), con correo, IP y motivo.
const INGRESOS = {
  'AUTH.LOGIN.OK': 'Ingreso con clave',
  'AUTH.LOGIN.FALLIDO': 'Ingreso rechazado (clave)',
  'AUTH.GOOGLE.OK': 'Ingreso con Google',
  'AUTH.GOOGLE.FALLIDO': 'Ingreso rechazado (Google)',
};
// Cambios de Accesos → Galerías (dirección, teléfono y foto), desde el 11/11/2026.
const GALERIAS = {
  GALERIA_DATOS_ACTUALIZADOS: 'Galería: datos actualizados',
  GALERIA_FOTO_ACTUALIZADA: 'Galería: foto actualizada',
  GALERIA_FOTO_QUITADA: 'Galería: foto quitada',
  GALERIAS_ORDEN_ACTUALIZADO: 'Galerías: orden cambiado',
};
const nombreAccion = (accion = '') => INGRESOS[accion] || GALERIAS[accion] || accion;

/** El detalle de un ingreso viene en JSON: se muestra «correo · IP · motivo». */
const leerIngreso = (row) => {
  if (!INGRESOS[row.accion] || !row.detalle) return null;
  try {
    return JSON.parse(row.detalle);
  } catch {
    return null;
  }
};

const accionStyle = (accion = '') => {
  const a = accion.toUpperCase();
  if (a.startsWith('AUTH.') && a.endsWith('.FALLIDO')) return { background: '#fee2e2', color: '#991b1b' };
  if (a.startsWith('AUTH.')) return { background: '#dcfce7', color: '#15803d' };
  if (/(CREAR|CREATE|ALTA|ASIGN)/.test(a))    return { background: '#dcfce7', color: '#15803d' };
  if (/(ELIMIN|DELETE|REVOC|BAJA|DESACT)/.test(a)) return { background: '#fee2e2', color: '#991b1b' };
  if (/(ACTUALIZ|UPDATE|CAMBI|MODIF|REEMPLAZ)/.test(a)) return { background: '#fff7ed', color: '#b45309' };
  return { background: '#e2e8f0', color: '#334155' };
};

export default function AuditoriaTab({ refreshAuditoria, auditoria, usuarios }) {
  const [filtroAccion, setFiltroAccion] = useState('');
  const [page, setPage] = useState(1);

  const usuarioMap = useMemo(() => {
    if (!Array.isArray(usuarios)) return {};
    return Object.fromEntries(usuarios.map((u) => [u.usuarioId, u.email || `#${u.usuarioId}`]));
  }, [usuarios]);

  const accionesUnicas = useMemo(() => {
    const set = new Set((auditoria || []).map((r) => r.accion).filter(Boolean));
    return [...set].sort();
  }, [auditoria]);

  const filasFiltradas = useMemo(
    () => (filtroAccion ? (auditoria || []).filter((r) => r.accion === filtroAccion) : (auditoria || [])),
    [auditoria, filtroAccion]
  );

  const totalPages = Math.max(1, Math.ceil(filasFiltradas.length / PAGE_SIZE_AUDIT));
  const safePage = Math.min(page, totalPages);
  const filasPagina = filasFiltradas.slice((safePage - 1) * PAGE_SIZE_AUDIT, safePage * PAGE_SIZE_AUDIT);
  const desde = filasFiltradas.length === 0 ? 0 : (safePage - 1) * PAGE_SIZE_AUDIT + 1;
  const hasta = Math.min(safePage * PAGE_SIZE_AUDIT, filasFiltradas.length);

  const handleFiltroChange = (valor) => { setFiltroAccion(valor); setPage(1); };

  return (
    <div className="tab-content-accesos">
      <div className="accesos-section-title">
        <div>
          <h2>Auditoría de seguridad</h2>
          <p>Últimos 100 eventos: quién hizo qué y cuándo.</p>
        </div>
        <button className="btn btn-outline-secondary btn-sm" onClick={refreshAuditoria}>
          <i className="bi bi-arrow-clockwise me-1" />Actualizar
        </button>
      </div>

      <div className="accesos-toolbar" style={{ gridTemplateColumns: 'minmax(200px, 260px) auto' }}>
        <select className="form-select" value={filtroAccion} onChange={(e) => handleFiltroChange(e.target.value)}>
          <option value="">Todas las acciones</option>
          {accionesUnicas.map((a) => <option key={a} value={a}>{nombreAccion(a)}</option>)}
        </select>
        <div className="accesos-toolbar-meta" style={{ justifyContent: 'flex-start' }}>
          <span><strong>{filasFiltradas.length}</strong> registro{filasFiltradas.length !== 1 ? 's' : ''}</span>
          {filtroAccion && (
            <button className="btn btn-link btn-sm p-0" onClick={() => handleFiltroChange('')}>
              <i className="bi bi-x-circle me-1" />Limpiar filtro
            </button>
          )}
        </div>
      </div>

      <div className="table-responsive">
        <table className="table accesos-table mb-0">
          <thead>
            <tr>
              <th style={{ width: 170 }}>Fecha</th>
              <th>Actor</th>
              <th>Acción</th>
              <th>Entidad</th>
              <th>Detalle</th>
            </tr>
          </thead>
          <tbody>
            {filasPagina.map((row) => {
              const ingreso = leerIngreso(row);
              return (
                <tr key={row.auditoriaSeguridadId}>
                  <td className="text-nowrap text-muted" style={{ fontSize: '0.83rem' }}>{formatDate(row.fechaUtc)}</td>
                  <td>
                    <span title={`ID: ${row.actorUsuarioId}`}>
                      {row.actorUsuarioId
                        ? (usuarioMap[row.actorUsuarioId] || `#${row.actorUsuarioId}`)
                        : (ingreso?.email || '—')}
                    </span>
                  </td>
                  <td><span className="accesos-cell-pill" style={accionStyle(row.accion)}>{nombreAccion(row.accion)}</span></td>
                  <td>{`${row.entidad}${row.entidadId ? ` (${row.entidadId})` : ''}`}</td>
                  <td className="text-muted text-break" style={{ fontSize: '0.83rem' }}>
                    {ingreso
                      ? [ingreso.email, ingreso.ip && `IP ${ingreso.ip}`, ingreso.motivo].filter(Boolean).join(' · ')
                      : (row.detalle || '—')}
                  </td>
                </tr>
              );
            })}
            {filasPagina.length === 0 && (
              <tr>
                <td colSpan={5}>
                  <div className="accesos-empty">
                    <i className="bi bi-journal-text" />
                    Sin registros{filtroAccion ? ` para la acción "${filtroAccion}"` : ''}.
                  </div>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="accesos-pagination">
        <span>{filasFiltradas.length > 0 ? `Mostrando ${desde}–${hasta} de ${filasFiltradas.length}` : ''}</span>
        {totalPages > 1 && (
          <nav aria-label="Paginación auditoría">
            <ul className="pagination pagination-sm mb-0">
              <li className={`page-item${safePage === 1 ? ' disabled' : ''}`}>
                <button className="page-link" onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={safePage === 1}>‹</button>
              </li>
              {Array.from({ length: Math.min(totalPages, 7) }, (_, i) => {
                const start = Math.max(1, Math.min(safePage - 3, totalPages - 6));
                const num = start + i;
                if (num > totalPages) return null;
                return (
                  <li key={num} className={`page-item${safePage === num ? ' active' : ''}`}>
                    <button className="page-link" onClick={() => setPage(num)}>{num}</button>
                  </li>
                );
              })}
              <li className={`page-item${safePage === totalPages ? ' disabled' : ''}`}>
                <button className="page-link" onClick={() => setPage((p) => Math.min(totalPages, p + 1))} disabled={safePage === totalPages}>›</button>
              </li>
            </ul>
          </nav>
        )}
      </div>
    </div>
  );
}
