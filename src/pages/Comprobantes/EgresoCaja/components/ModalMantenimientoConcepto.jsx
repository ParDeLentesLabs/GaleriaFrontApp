import { useEffect, useState } from 'react';
import { conceptoEgresoService } from '../../../../api/services';
import ModalConfirmar from '../../../../components/ModalConfirmar';
import { ButtonSpinner } from '../../../../components/Spinner';

// Tipo (tc) como PLAN_5 de FoxPro: S = egreso (sale de caja), E = cobro (cargo a los inquilinos).
// El formulario no lo mandaba y la API toma S por defecto: editar un concepto de cobro, como
// E004 ENERGIA, lo convertía en egreso.
const EMPTY_FORM = { codigo: '', cuenta: '', descripcion: '', grupo: 'ALQUILER', tc: 'S', activo: true };
const TIPOS = { S: 'Egreso', E: 'Cobro' };

export default function ModalMantenimientoConcepto({ show, onClose, onConceptosChange }) {
  const [conceptos, setConceptos] = useState([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [showForm, setShowForm] = useState(false);
  const [confirmDlg, setConfirmDlg] = useState({ show: false, titulo: '', mensaje: '', onConfirm: null, danger: false });

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await conceptoEgresoService.getAll();
      setConceptos(data || []);
      onConceptosChange?.(data || []);
    } catch (e) {
      setError(e?.response?.data?.message ?? e?.message ?? 'No se pudieron cargar los conceptos.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (show) load();
  }, [show]);

  const handleNew = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setShowForm(true);
  };

  const handleEdit = (c) => {
    setEditingId(c.id);
    setForm({ codigo: c.codigo, cuenta: c.cuenta, descripcion: c.descripcion || '', grupo: c.grupo, tc: c.tc === 'E' ? 'E' : 'S', activo: c.activo });
    setShowForm(true);
  };

  const handleCancel = () => {
    setShowForm(false);
    setEditingId(null);
    setForm(EMPTY_FORM);
  };

  const handleSave = async () => {
    if (!form.codigo.trim()) { setError('El código es obligatorio.'); return; }
    if (!form.cuenta.trim()) { setError('La cuenta es obligatoria.'); return; }
    setError('');
    setSaving(true);
    try {
      if (editingId) {
        await conceptoEgresoService.update(editingId, form);
      } else {
        await conceptoEgresoService.create(form);
      }
      await load();
      handleCancel();
    } catch (e) {
      setError(e?.response?.data?.message ?? e?.message ?? 'Error al guardar.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = (c) => {
    setConfirmDlg({
      show: true,
      titulo: 'Eliminar concepto',
      mensaje: `¿Eliminar el concepto "${c.cuenta}"?`,
      danger: true,
      onConfirm: async () => {
        setConfirmDlg(d => ({ ...d, show: false }));
        try {
          await conceptoEgresoService.remove(c.id);
          await load();
        } catch (e) {
          setError(e?.response?.data?.message ?? e?.message ?? 'No se pudo eliminar.');
        }
      },
    });
  };

  if (!show) return null;

  return (
    <div className="modal show d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 1060 }}>
      <div className="modal-dialog modal-lg modal-dialog-centered modal-dialog-scrollable">
        <div className="modal-content">
          <div className="modal-header bg-primary text-white">
            <h5 className="modal-title fw-bold" style={{ fontSize: '0.95rem' }}>
              <i className="bi bi-tags me-2" />MANTENIMIENTO DE CONCEPTOS DE EGRESO
            </h5>
            <button type="button" className="btn-close btn-close-white" onClick={onClose} />
          </div>

          <div className="modal-body" style={{ fontSize: '0.85rem' }}>
            {error && <div className="alert alert-danger py-2">{error}</div>}

            {showForm && (
              <div className="bg-light p-3 rounded mb-3 border">
                <h6 className="fw-bold mb-3">{editingId ? 'Editar concepto' : 'Nuevo concepto'}</h6>
                <div className="row g-2">
                  <div className="col-md-3">
                    <label htmlFor="modal-mantenimiento-concepto-codigo" className="form-label fw-semibold small">CODIGO:</label>
                    <input id="modal-mantenimiento-concepto-codigo"
                      className="form-control form-control-sm"
                      value={form.codigo}
                      onChange={(e) => setForm((p) => ({ ...p, codigo: e.target.value.toUpperCase() }))}
                      placeholder="Ej: E007"
                      disabled={!!editingId}
                    />
                  </div>
                  <div className="col-md-4">
                    <label htmlFor="modal-mantenimiento-concepto-cuenta" className="form-label fw-semibold small">CUENTA:</label>
                    <input id="modal-mantenimiento-concepto-cuenta"
                      className="form-control form-control-sm"
                      value={form.cuenta}
                      onChange={(e) => setForm((p) => ({ ...p, cuenta: e.target.value.toUpperCase() }))}
                      placeholder="Nombre del concepto"
                    />
                  </div>
                  <div className="col-md-5">
                    <label htmlFor="modal-mantenimiento-concepto-descripcion" className="form-label fw-semibold small">DESCRIPCION:</label>
                    <input id="modal-mantenimiento-concepto-descripcion"
                      className="form-control form-control-sm"
                      value={form.descripcion}
                      onChange={(e) => setForm((p) => ({ ...p, descripcion: e.target.value }))}
                      placeholder="Descripcion adicional (opcional)"
                    />
                  </div>
                  <div className="col-md-4">
                    <label htmlFor="modal-mantenimiento-concepto-grupo" className="form-label fw-semibold small">GRUPO:</label>
                    <select id="modal-mantenimiento-concepto-grupo"
                      className="form-select form-select-sm"
                      value={form.grupo}
                      onChange={(e) => setForm((p) => ({ ...p, grupo: e.target.value }))}
                    >
                      <option value="ALQUILER">ALQUILER</option>
                      <option value="MANTENIMIENTO">MANTENIMIENTO</option>
                    </select>
                  </div>
                  <div className="col-md-4">
                    <label className="form-label fw-semibold small" htmlFor="selTipoConcepto">TIPO:</label>
                    <select
                      id="selTipoConcepto"
                      className="form-select form-select-sm"
                      value={form.tc}
                      onChange={(e) => setForm((p) => ({ ...p, tc: e.target.value }))}
                    >
                      <option value="S">EGRESO (sale de caja)</option>
                      <option value="E">COBRO (cargo a inquilinos)</option>
                    </select>
                  </div>
                  <div className="col-md-4 d-flex align-items-end">
                    <div className="form-check mb-1">
                      <input
                        className="form-check-input"
                        type="checkbox"
                        id="chkActivo"
                        checked={form.activo}
                        onChange={(e) => setForm((p) => ({ ...p, activo: e.target.checked }))}
                      />
                      <label className="form-check-label fw-semibold small" htmlFor="chkActivo">Activo</label>
                    </div>
                  </div>
                  <div className="col-md-5 d-flex align-items-end gap-2">
                    <button className="btn btn-primary btn-sm px-3" onClick={handleSave} disabled={saving}>
                      {saving ? <ButtonSpinner /> : <i className="bi bi-save me-1" />}
                      {editingId ? 'Actualizar' : 'Agregar'}
                    </button>
                    <button className="btn btn-outline-secondary btn-sm px-3" onClick={handleCancel}>
                      Cancelar
                    </button>
                  </div>
                </div>
              </div>
            )}

            <div className="d-flex justify-content-between align-items-center mb-2">
              <span className="text-muted small">{conceptos.length} concepto(s) registrado(s)</span>
              {!showForm && (
                <button className="btn btn-success btn-sm px-3" onClick={handleNew}>
                  <i className="bi bi-plus-lg me-1" />Nuevo concepto
                </button>
              )}
            </div>

            {loading ? (
              <div className="text-center py-3"><ButtonSpinner /></div>
            ) : (
              <table className="table table-sm table-hover table-bordered mb-0">
                <thead className="table-primary">
                  <tr>
                    <th style={{ width: '90px' }}>Codigo</th>
                    <th>Cuenta</th>
                    <th>Descripcion</th>
                    <th style={{ width: '110px' }}>Grupo</th>
                    <th style={{ width: '70px' }} className="text-center">Tipo</th>
                    <th style={{ width: '60px' }} className="text-center">Activo</th>
                    <th style={{ width: '80px' }} className="col-acciones text-center">Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {conceptos.length === 0 && (
                    <tr><td colSpan={7} className="text-center text-muted py-3">Sin conceptos registrados</td></tr>
                  )}
                  {conceptos.map((c) => (
                    <tr key={c.id} className={!c.activo ? 'text-muted' : ''}>
                      <td className="fw-semibold">{c.codigo}</td>
                      <td>{c.cuenta}</td>
                      <td>{c.descripcion || <span className="text-muted">—</span>}</td>
                      <td><span className={`badge ${c.grupo === 'ALQUILER' ? 'bg-primary' : 'bg-success'}`}>{c.grupo}</span></td>
                      <td className="text-center small">{TIPOS[c.tc] ?? c.tc}</td>
                      <td className="text-center">
                        {c.activo
                          ? <i className="bi bi-check-circle-fill text-success" />
                          : <i className="bi bi-x-circle-fill text-danger" />}
                      </td>
                      <td className="text-center">
                        <div className="d-flex gap-1 justify-content-center">
                          <button className="btn btn-outline-primary btn-sm p-0 px-1" title="Editar" onClick={() => handleEdit(c)}>
                            <i className="bi bi-pencil" style={{ fontSize: '0.75rem' }} />
                          </button>
                          <button className="btn btn-outline-danger btn-sm p-0 px-1" title="Eliminar" onClick={() => handleDelete(c)}>
                            <i className="bi bi-trash" style={{ fontSize: '0.75rem' }} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>

          <div className="modal-footer bg-light">
            <button type="button" className="btn btn-outline-secondary px-4 fw-semibold" style={{ fontSize: '0.85rem' }} onClick={onClose}>
              Cerrar
            </button>
          </div>
        </div>
      </div>
      <ModalConfirmar
        show={confirmDlg.show}
        titulo={confirmDlg.titulo}
        mensaje={confirmDlg.mensaje}
        danger={confirmDlg.danger}
        onConfirm={confirmDlg.onConfirm}
        onCancel={() => setConfirmDlg(d => ({ ...d, show: false }))}
      />
    </div>
  );
}
