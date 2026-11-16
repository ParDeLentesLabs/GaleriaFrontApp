import React, { useState } from 'react';
import { ButtonSpinner } from '../../../../components/Spinner';
import accesosService from '../../../../api/services/accesosService';

const formDe = (usuario) => ({
  nombre: usuario?.nombre ?? '',
  apellido: usuario?.apellido ?? '',
  email: usuario?.email ?? '',
  telefono: usuario?.telefono ?? '',
});

/**
 * Corrige los datos de un usuario y permite restablecerle la contraseña.
 * Antes no existía: un nombre mal escrito quedaba mal para siempre, cambiar de
 * correo obligaba a crear otra cuenta perdiendo el historial, y una contraseña
 * olvidada solo se arreglaba tocando la base de datos.
 *
 * El padre le pone `key` con el id del usuario: el estado se reinicia al abrirlo para otra
 * persona y no cuando se recarga la lista, que es lo que borraba la contraseña temporal.
 */
export default function ModalEditarUsuario({ usuario, onClose, onGuardado }) {
  const [form, setForm] = useState(() => formDe(usuario));
  const [guardando, setGuardando] = useState(false);
  const [restableciendo, setRestableciendo] = useState(false);
  const [error, setError] = useState('');
  const [aviso, setAviso] = useState('');
  const [temporal, setTemporal] = useState('');
  const [copiada, setCopiada] = useState(false);
  const [confirmarReset, setConfirmarReset] = useState(false);

  if (!usuario) return null;

  const cambiar = (campo) => (e) => setForm((f) => ({ ...f, [campo]: e.target.value }));

  const correoCambia = form.email.trim().toLowerCase() !== String(usuario.email ?? '').toLowerCase();
  const valido = form.nombre.trim() && form.email.trim().includes('@');

  const guardar = async () => {
    setGuardando(true); setError(''); setAviso('');
    try {
      await accesosService.actualizarUsuario(usuario.usuarioId, {
        nombre: form.nombre.trim(),
        apellido: form.apellido.trim() || null,
        email: form.email.trim(),
        telefono: form.telefono.trim() || null,
      });
      setAviso('Datos actualizados.');
      onGuardado?.();
    } catch (e) {
      setError(e?.message || 'No se pudo actualizar.');
    } finally {
      setGuardando(false);
    }
  };

  const copiar = async () => {
    try {
      await navigator.clipboard.writeText(temporal);
      setCopiada(true);
    } catch {
      setCopiada(false);
      setError('No se pudo copiar: selecciónela y cópiela a mano.');
    }
  };

  const restablecer = async () => {
    setRestableciendo(true); setError(''); setAviso(''); setTemporal(''); setCopiada(false);
    try {
      const res = await accesosService.restablecerPassword(usuario.usuarioId);
      const clave = res?.data?.passwordTemporal ?? res?.passwordTemporal;
      if (clave) setTemporal(clave);
      else setAviso('Contraseña restablecida.');
      setConfirmarReset(false);
      onGuardado?.();
    } catch (e) {
      setError(e?.message || 'No se pudo restablecer la contraseña.');
    } finally {
      setRestableciendo(false);
    }
  };

  return (
    <div className="modal-backdrop-accesos">
      <div className="modal-dialog-accesos">
        <div className="modal-content-accesos">
          <div className="modal-header-accesos">
            <h5 className="modal-title">
              <i className="bi bi-pencil-square me-2" />Editar usuario
            </h5>
            <button className="btn-close" onClick={onClose} disabled={guardando || restableciendo} />
          </div>

          <div className="modal-body-accesos">
            {error && (
              <div className="alert alert-danger py-2 small mb-3">
                <i className="bi bi-exclamation-triangle-fill me-1" />{error}
              </div>
            )}
            {aviso && !temporal && (
              <div className="alert alert-success py-2 small mb-3">
                <i className="bi bi-check-circle-fill me-1" />{aviso}
              </div>
            )}

            <div className="row g-3">
              <div className="col-md-6">
                <label htmlFor="modal-editar-usuario-nombre" className="form-label small fw-semibold">Nombre *</label>
                <input id="modal-editar-usuario-nombre" className="form-control" value={form.nombre} onChange={cambiar('nombre')} maxLength={100} />
              </div>
              <div className="col-md-6">
                <label htmlFor="modal-editar-usuario-apellido" className="form-label small fw-semibold">Apellido</label>
                <input id="modal-editar-usuario-apellido" className="form-control" value={form.apellido} onChange={cambiar('apellido')} maxLength={100} />
              </div>
              <div className="col-md-7">
                <label htmlFor="modal-editar-usuario-correo" className="form-label small fw-semibold">Correo *</label>
                <input id="modal-editar-usuario-correo" className="form-control" type="email" value={form.email} onChange={cambiar('email')} maxLength={250} />
                {correoCambia && (
                  <div className="form-text text-warning">
                    <i className="bi bi-exclamation-triangle me-1" />
                    Con este correo inicia sesión. El cambio queda registrado en la auditoría.
                  </div>
                )}
              </div>
              <div className="col-md-5">
                <label htmlFor="modal-editar-usuario-telefono" className="form-label small fw-semibold">Teléfono</label>
                <input id="modal-editar-usuario-telefono" className="form-control" value={form.telefono} onChange={cambiar('telefono')} maxLength={20} />
              </div>
            </div>

            <hr className="my-4" />

            <div className="d-flex align-items-start justify-content-between gap-3 flex-wrap">
              <div>
                <div className="fw-semibold small">Contraseña</div>
                <div className="text-muted" style={{ fontSize: '.82rem' }}>
                  Se genera una temporal que solo se muestra una vez: entréguesela a la persona en privado. La
                  clave la pone y la cambia solo la administración; la persona no puede cambiarla por su cuenta, así que
                  si la olvida se restablece aquí. Al restablecerla se cierran sus sesiones abiertas.
                </div>
              </div>
              {!confirmarReset ? (
                <button
                  className="btn btn-outline-warning btn-sm"
                  onClick={() => setConfirmarReset(true)}
                  disabled={restableciendo}
                >
                  <i className="bi bi-key me-1" />Restablecer
                </button>
              ) : (
                <div className="d-flex gap-2">
                  <button className="btn btn-outline-secondary btn-sm" onClick={() => setConfirmarReset(false)}>
                    Cancelar
                  </button>
                  <button className="btn btn-warning btn-sm" onClick={restablecer} disabled={restableciendo}>
                    {restableciendo ? <ButtonSpinner /> : <i className="bi bi-key-fill me-1" />}
                    Confirmar
                  </button>
                </div>
              )}
            </div>

            {temporal && (
              <div className="alert alert-warning mt-3 mb-0">
                <div className="small fw-semibold mb-1">
                  <i className="bi bi-shield-lock me-1" />Contraseña temporal — anótela ahora
                </div>
                <div className="d-flex align-items-center gap-2">
                  <code className="fs-6 px-2 py-1 bg-white rounded border user-select-all">{temporal}</code>
                  <button
                    className={`btn btn-sm ${copiada ? 'btn-success' : 'btn-outline-secondary'}`}
                    onClick={copiar}
                    title="Copiar al portapapeles"
                  >
                    <i className={`bi ${copiada ? 'bi-clipboard-check' : 'bi-clipboard'} me-1`} />
                    {copiada ? 'Copiada' : 'Copiar'}
                  </button>
                </div>
                <div className="small text-muted mt-1">No vuelve a mostrarse al cerrar esta ventana.</div>
              </div>
            )}
          </div>

          <div className="modal-footer-accesos">
            <button className="btn btn-outline-secondary" onClick={onClose} disabled={guardando || restableciendo}>
              Cerrar
            </button>
            <button className="btn btn-primary" onClick={guardar} disabled={!valido || guardando}>
              {guardando ? <ButtonSpinner /> : <i className="bi bi-save me-1" />}
              Guardar cambios
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
