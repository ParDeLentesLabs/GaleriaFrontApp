import React from 'react';
import { formatDate } from '../utils';

// «Chrome en Windows», «Firefox en Android»… a partir del texto del navegador; si no se reconoce, el texto recortado.
const resumirNavegador = (texto) => {
  if (!texto) return '—';
  const navegador = /Edg\//.test(texto) ? 'Edge' : /OPR\//.test(texto) ? 'Opera' : /Chrome\//.test(texto) ? 'Chrome'
    : /Firefox\//.test(texto) ? 'Firefox' : /Safari\//.test(texto) ? 'Safari' : null;
  const sistema = /Windows/.test(texto) ? 'Windows' : /Android/.test(texto) ? 'Android' : /iPhone|iPad/.test(texto) ? 'iOS'
    : /Mac OS/.test(texto) ? 'macOS' : /Linux/.test(texto) ? 'Linux' : null;
  if (navegador) return sistema ? `${navegador} en ${sistema}` : navegador;
  return texto.length > 40 ? `${texto.slice(0, 40)}…` : texto;
};

/**
 * Sesiones abiertas ahora: quién entró, a qué galería, desde qué IP y cuándo la usó por última vez. Un SuperAdmin puede
 * cerrar cualquiera: esa persona tiene que volver a ingresar.
 */
export default function SesionesTab({ sesiones, loadData, onCerrar, miSesion }) {
  return (
    <div className="tab-content-accesos">
      <div className="accesos-section-title">
        <div>
          <h2>Sesiones abiertas</h2>
          <p>
            Cada ingreso abre una sesión que dura hasta 12 horas y que se cierra a las 8 p. m. (hora de Lima), lo que llegue antes.
            Cerrarla aquí obliga a la persona a ingresar de nuevo.
          </p>
        </div>
        <button className="btn btn-outline-secondary btn-sm" onClick={loadData} title="Actualizar lista">
          <i className="bi bi-arrow-clockwise me-1" />Actualizar
        </button>
      </div>

      <div className="table-responsive">
        <table className="table accesos-table mb-0">
          <thead>
            <tr>
              <th>Usuario</th>
              <th>Galería</th>
              <th>Desde</th>
              <th>Último uso</th>
              <th className="d-none d-lg-table-cell">Equipo</th>
              <th className="col-acciones text-end" style={{ width: 120 }}>Acción</th>
            </tr>
          </thead>
          <tbody>
            {sesiones.map((s) => (
              <tr key={s.sesionId}>
                <td>
                  <div className="accesos-user-name">{s.nombre}</div>
                  <div className="accesos-user-email">{s.email}</div>
                </td>
                <td>{s.galeria || '—'}</td>
                <td className="small">{formatDate(s.inicioUtc)}</td>
                <td className="small">{formatDate(s.ultimaActividadUtc)}</td>
                <td className="d-none d-lg-table-cell small" title={s.navegador || ''}>
                  {resumirNavegador(s.navegador)}{s.ip ? <span className="text-muted"> · {s.ip}</span> : null}
                </td>
                <td className="text-end">
                  {miSesion && s.sesionId === miSesion
                    ? <span className="badge text-bg-light border">Esta sesión</span>
                    : (
                      <button className="btn btn-outline-danger btn-sm" onClick={() => onCerrar(s)} title="La persona tiene que volver a ingresar">
                        <i className="bi bi-x-circle me-1" />Cerrar
                      </button>
                    )}
                </td>
              </tr>
            ))}
            {sesiones.length === 0 && (
              <tr>
                <td colSpan={6}>
                  <div className="accesos-empty">
                    <i className="bi bi-person-check" />
                    No hay sesiones abiertas.
                  </div>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
