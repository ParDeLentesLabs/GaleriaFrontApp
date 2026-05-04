import { useState, useEffect, useContext } from 'react';
import Breadcrumb from '../../../components/Breadcrumb';
import { AuthContext } from '../../../context/AuthContext';
import { pisosEdificioService, localesService } from '../../../api/services';

const MONEDAS = ['SOLES', 'DOLARES'];
const SITUACIONES = ['ACTUAL', 'VENCIDO'];

const EMPTY_FORM = {
  codigo: '',
  reg: '',
  pisoId: '',
  pisoTexto: '',
  nombre: '',
  ruc: '',
  dni: '',
  representanteLegal: '',
  telefono: '',
  celular: '',
  direccion: '',
  metraje: '',
  fechaInicio: '',
  fechaFin: '',
  pagoMensual: '',
  moneda: 'SOLES',
  situacion: 'ACTUAL',
  activo: 'S',
  orden: '',
};

function Tiendas() {
  const authContext = useContext(AuthContext);
  let selectedGaleria = authContext?.selectedGaleria;
  if (!selectedGaleria) {
    try {
      const raw = localStorage.getItem('selectedGaleria');
      if (raw) selectedGaleria = JSON.parse(raw);
    } catch (_) {}
  }

  const [pisos, setPisos] = useState([]);
  const [selectedPisoId, setSelectedPisoId] = useState('');
  const [locales, setLocales] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);

  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const breadcrumbItems = [
    { label: 'Mantenimiento', path: '/mantenimiento' },
    { label: 'Locales Comerciales', path: '/mantenimiento/tiendas' },
  ];

  useEffect(() => {
    if (selectedGaleria?.id) {
      cargarPisos();
    }
  }, [selectedGaleria?.id]);

  useEffect(() => {
    if (selectedPisoId) {
      cargarLocales(selectedPisoId);
    } else if (selectedGaleria?.id) {
      cargarTodosLosLocales();
    }
  }, [selectedPisoId]);

  const cargarPisos = async () => {
    try {
      const data = await pisosEdificioService.getPisosByGaleria(selectedGaleria.id);
      const sorted = (data || []).sort((a, b) => a.numero - b.numero);
      setPisos(sorted);
    } catch {
      setError('No se pudieron cargar los pisos.');
    }
  };

  const cargarTodosLosLocales = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await localesService.getLocales();
      setLocales(data || []);
    } catch {
      setError('No se pudieron cargar los locales.');
    } finally {
      setLoading(false);
    }
  };

  const cargarLocales = async (pisoId) => {
    setLoading(true);
    setError('');
    try {
      const data = await localesService.getLocalesByPiso(pisoId);
      setLocales(data || []);
    } catch {
      setError('No se pudieron cargar los locales del piso seleccionado.');
    } finally {
      setLoading(false);
    }
  };

  const handleOpenCreate = () => {
    setEditingId(null);
    setForm({
      codigo: 'T-TEST-01',
      reg: '1',
      pisoId: selectedPisoId || (pisos[0]?.pisoId ?? pisos[0]?.id ?? ''),
      pisoTexto: 'Piso 1',
      nombre: 'Tienda de Prueba',
      ruc: '20123456789',
      dni: '12345678',
      representanteLegal: 'Juan Pérez López',
      telefono: '014445566',
      celular: '987654321',
      direccion: 'Av. Principal 123, Lima',
      metraje: '25.5',
      fechaInicio: '2026-01-01',
      fechaFin: '2026-12-31',
      pagoMensual: '1500',
      moneda: 'SOLES',
      situacion: 'ACTUAL',
      activo: 'S',
      orden: '1',
    });
    setFormError('');
    setShowModal(true);
  };

  const handleOpenEdit = (local) => {
    setEditingId(local.tiendaId);
    setForm({
      codigo: local.codigo || '',
      reg: local.reg ?? '',
      pisoId: local.pisoId ?? '',
      pisoTexto: local.pisoTexto || '',
      nombre: local.nombre || '',
      ruc: local.ruc || '',
      dni: local.dni || '',
      representanteLegal: local.representanteLegal || '',
      telefono: local.telefono || '',
      celular: local.celular || '',
      direccion: local.direccion || '',
      metraje: local.metraje ?? '',
      fechaInicio: local.fechaInicio ? local.fechaInicio.substring(0, 10) : '',
      fechaFin: local.fechaFin ? local.fechaFin.substring(0, 10) : '',
      pagoMensual: local.pagoMensual ?? '',
      moneda: local.moneda || 'SOLES',
      situacion: local.situacion || 'ACTUAL',
      activo: local.activo || 'S',
      orden: local.orden ?? '',
    });
    setFormError('');
    setShowModal(true);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const buildPayload = () => ({
    codigo: form.codigo.trim(),
    reg: form.reg !== '' ? Number(form.reg) : null,
    pisoId: form.pisoId !== '' ? Number(form.pisoId) : null,
    pisoTexto: form.pisoTexto.trim() || null,
    nombre: form.nombre.trim() || null,
    ruc: form.ruc.trim() || null,
    dni: form.dni.trim() || null,
    representanteLegal: form.representanteLegal.trim() || null,
    telefono: form.telefono.trim() || null,
    celular: form.celular.trim() || null,
    direccion: form.direccion.trim() || null,
    metraje: form.metraje !== '' ? Number(form.metraje) : null,
    fechaInicio: form.fechaInicio || null,
    fechaFin: form.fechaFin || null,
    pagoMensual: form.pagoMensual !== '' ? Number(form.pagoMensual) : null,
    moneda: form.moneda || null,
    situacion: form.situacion || null,
    activo: form.activo || null,
    orden: form.orden !== '' ? Number(form.orden) : null,
  });

  const handleSave = async () => {
    if (!form.codigo.trim()) {
      setFormError('El código del local es obligatorio.');
      return;
    }
    setSaving(true);
    setFormError('');
    try {
      const payload = buildPayload();
      if (editingId) {
        await localesService.updateLocal(editingId, payload);
        setSuccessMessage('Local actualizado correctamente.');
      } else {
        await localesService.createLocal(payload);
        setSuccessMessage('Local creado correctamente.');
      }
      setShowModal(false);
      if (selectedPisoId) {
        await cargarLocales(selectedPisoId);
      } else {
        await cargarTodosLosLocales();
      }
      setTimeout(() => setSuccessMessage(''), 3000);
    } catch (err) {
      const msg = err?.response?.data?.message || 'Error al guardar el local.';
      setFormError(msg);
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteClick = (local) => {
    setDeleteTarget(local);
    setShowDeleteModal(true);
  };

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return;
    try {
      await localesService.deleteLocal(deleteTarget.tiendaId);
      setShowDeleteModal(false);
      setDeleteTarget(null);
      setSuccessMessage('Local eliminado.');
      if (selectedPisoId) {
        await cargarLocales(selectedPisoId);
      } else {
        await cargarTodosLosLocales();
      }
      setTimeout(() => setSuccessMessage(''), 3000);
    } catch {
      setShowDeleteModal(false);
      setError('No se pudo eliminar el local.');
    }
  };

  const pisoNombre = (pisoId) => {
    const piso = pisos.find((p) => p.pisoId === pisoId || p.id === pisoId);
    return piso ? piso.nombre : pisoId ?? '—';
  };

  if (!selectedGaleria) {
    return (
      <div className="container-fluid p-4">
        <div className="alert alert-warning">
          Selecciona una galería primero.
        </div>
      </div>
    );
  }

  return (
    <div className="container-fluid p-4">
      <Breadcrumb items={breadcrumbItems} />
      <div className="d-flex align-items-center justify-content-between mb-3">
        <h4 className="mb-0">
          <i className="bi bi-shop me-2"></i>
          Locales Comerciales — {selectedGaleria.nombre || selectedGaleria.nombreComercial || `Galería ${selectedGaleria.id}`}
        </h4>
        <button className="btn btn-primary btn-sm" onClick={handleOpenCreate}>
          <i className="bi bi-plus-lg me-1"></i> Nuevo Local
        </button>
      </div>

      {/* Filtro por piso */}
      <div className="row mb-3">
        <div className="col-md-4">
          <label className="form-label fw-semibold">Filtrar por piso</label>
          <select
            className="form-select form-select-sm"
            value={selectedPisoId}
            onChange={(e) => setSelectedPisoId(e.target.value)}
          >
            <option value="">— Todos los pisos —</option>
            {pisos.map((p) => (
              <option key={p.pisoId ?? p.id} value={p.pisoId ?? p.id}>
                {p.nombre} (N° {p.numero})
              </option>
            ))}
          </select>
        </div>
      </div>

      {error && <div className="alert alert-danger py-2">{error}</div>}
      {successMessage && <div className="alert alert-success py-2">{successMessage}</div>}

      {loading ? (
        <div className="text-center py-5">
          <div className="spinner-border text-primary" role="status" />
        </div>
      ) : (
        <div className="table-responsive">
          <table className="table table-sm table-hover table-bordered align-middle">
            <thead className="table-dark">
              <tr>
                <th>Código</th>
                <th>Nombre</th>
                <th>Piso</th>
                <th>Metraje</th>
                <th>Pago Mensual</th>
                <th>Moneda</th>
                <th>Situación</th>
                <th>Activo</th>
                <th style={{ width: 100 }}>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {locales.length === 0 ? (
                <tr>
                  <td colSpan={9} className="text-center text-muted py-4">
                    {selectedPisoId
                      ? 'No hay locales registrados en este piso.'
                      : 'No hay locales registrados para esta galería.'}
                  </td>
                </tr>
              ) : (
                locales.map((local) => (
                  <tr key={local.tiendaId}>
                    <td className="fw-semibold">{local.codigo}</td>
                    <td>{local.nombre || <span className="text-muted">—</span>}</td>
                    <td>{local.pisoId ? pisoNombre(local.pisoId) : (local.pisoTexto || <span className="text-muted">—</span>)}</td>
                    <td>{local.metraje != null ? `${local.metraje} m²` : '—'}</td>
                    <td>{local.pagoMensual != null ? local.pagoMensual.toLocaleString('es-PE', { minimumFractionDigits: 2 }) : '—'}</td>
                    <td>{local.moneda || '—'}</td>
                    <td>
                      <span className={`badge ${local.situacion === 'ACTUAL' ? 'bg-success' : 'bg-secondary'}`}>
                        {local.situacion || '—'}
                      </span>
                    </td>
                    <td>
                      <span className={`badge ${local.activo === 'S' ? 'bg-primary' : 'bg-warning text-dark'}`}>
                        {local.activo === 'S' ? 'Sí' : 'No'}
                      </span>
                    </td>
                    <td>
                      <button
                        className="btn btn-outline-primary btn-sm me-1"
                        title="Editar"
                        onClick={() => handleOpenEdit(local)}
                      >
                        <i className="bi bi-pencil"></i>
                      </button>
                      <button
                        className="btn btn-outline-danger btn-sm"
                        title="Eliminar"
                        onClick={() => handleDeleteClick(local)}
                      >
                        <i className="bi bi-trash"></i>
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
          <small className="text-muted">{locales.length} local(es) encontrado(s)</small>
        </div>
      )}

      {/* Modal Crear / Editar */}
      {showModal && (
        <div className="modal show d-block" tabIndex="-1" style={{ background: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog modal-lg modal-dialog-scrollable">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">
                  <i className="bi bi-shop me-2"></i>
                  {editingId ? 'Editar Local Comercial' : 'Nuevo Local Comercial'}
                </h5>
                <button className="btn-close" onClick={() => setShowModal(false)} />
              </div>
              <div className="modal-body">
                {formError && <div className="alert alert-danger py-2">{formError}</div>}
                <div className="row g-3">
                  <div className="col-md-4">
                    <label className="form-label">Código <span className="text-danger">*</span></label>
                    <input className="form-control" name="codigo" value={form.codigo} onChange={handleChange} maxLength={20} />
                  </div>
                  <div className="col-md-4">
                    <label className="form-label">Reg</label>
                    <input className="form-control" name="reg" type="number" value={form.reg} onChange={handleChange} />
                  </div>
                  <div className="col-md-4">
                    <label className="form-label">Piso</label>
                    <select className="form-select" name="pisoId" value={form.pisoId} onChange={handleChange}>
                      <option value="">— Sin piso asignado —</option>
                      {pisos.map((p) => (
                        <option key={p.pisoId ?? p.id} value={p.pisoId ?? p.id}>
                          {p.nombre} (N° {p.numero})
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="col-md-4">
                    <label className="form-label">Piso (texto libre)</label>
                    <input className="form-control" name="pisoTexto" value={form.pisoTexto} onChange={handleChange} maxLength={50} placeholder="Ej: Piso 1, Semisótano..." />
                  </div>
                  <div className="col-md-8">
                    <label className="form-label">Nombre del local</label>
                    <input className="form-control" name="nombre" value={form.nombre} onChange={handleChange} maxLength={200} />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label">RUC</label>
                    <input className="form-control" name="ruc" value={form.ruc} onChange={handleChange} maxLength={20} />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label">DNI</label>
                    <input className="form-control" name="dni" value={form.dni} onChange={handleChange} maxLength={20} />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label">Representante Legal</label>
                    <input className="form-control" name="representanteLegal" value={form.representanteLegal} onChange={handleChange} maxLength={200} />
                  </div>
                  <div className="col-md-3">
                    <label className="form-label">Teléfono</label>
                    <input className="form-control" name="telefono" value={form.telefono} onChange={handleChange} maxLength={50} />
                  </div>
                  <div className="col-md-3">
                    <label className="form-label">Celular</label>
                    <input className="form-control" name="celular" value={form.celular} onChange={handleChange} maxLength={50} />
                  </div>
                  <div className="col-12">
                    <label className="form-label">Dirección</label>
                    <input className="form-control" name="direccion" value={form.direccion} onChange={handleChange} maxLength={500} />
                  </div>
                  <div className="col-md-3">
                    <label className="form-label">Metraje (m²)</label>
                    <input className="form-control" name="metraje" type="number" step="0.01" value={form.metraje} onChange={handleChange} />
                  </div>
                  <div className="col-md-3">
                    <label className="form-label">Pago Mensual</label>
                    <input className="form-control" name="pagoMensual" type="number" step="0.01" value={form.pagoMensual} onChange={handleChange} />
                  </div>
                  <div className="col-md-3">
                    <label className="form-label">Moneda</label>
                    <select className="form-select" name="moneda" value={form.moneda} onChange={handleChange}>
                      {MONEDAS.map((m) => <option key={m} value={m}>{m}</option>)}
                    </select>
                  </div>
                  <div className="col-md-3">
                    <label className="form-label">Orden</label>
                    <input className="form-control" name="orden" type="number" value={form.orden} onChange={handleChange} />
                  </div>
                  <div className="col-md-4">
                    <label className="form-label">Fecha Inicio</label>
                    <input className="form-control" name="fechaInicio" type="date" value={form.fechaInicio} onChange={handleChange} />
                  </div>
                  <div className="col-md-4">
                    <label className="form-label">Fecha Fin</label>
                    <input className="form-control" name="fechaFin" type="date" value={form.fechaFin} onChange={handleChange} />
                  </div>
                  <div className="col-md-2">
                    <label className="form-label">Situación</label>
                    <select className="form-select" name="situacion" value={form.situacion} onChange={handleChange}>
                      {SITUACIONES.map((s) => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </div>
                  <div className="col-md-2">
                    <label className="form-label">Activo</label>
                    <select className="form-select" name="activo" value={form.activo} onChange={handleChange}>
                      <option value="S">Sí</option>
                      <option value="N">No</option>
                    </select>
                  </div>
                </div>
              </div>
              <div className="modal-footer">
                <button className="btn btn-secondary" onClick={() => setShowModal(false)} disabled={saving}>
                  Cancelar
                </button>
                <button className="btn btn-primary" onClick={handleSave} disabled={saving}>
                  {saving ? <span className="spinner-border spinner-border-sm me-1" /> : null}
                  {editingId ? 'Actualizar' : 'Crear'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal Eliminar */}
      {showDeleteModal && deleteTarget && (
        <div className="modal show d-block" tabIndex="-1" style={{ background: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog">
            <div className="modal-content">
              <div className="modal-header bg-danger text-white">
                <h5 className="modal-title">Confirmar Eliminación</h5>
                <button className="btn-close btn-close-white" onClick={() => setShowDeleteModal(false)} />
              </div>
              <div className="modal-body">
                <p>
                  ¿Estás seguro de que deseas eliminar el local{' '}
                  <strong>{deleteTarget.codigo}</strong>
                  {deleteTarget.nombre ? ` — ${deleteTarget.nombre}` : ''}?
                </p>
                <p className="text-muted small">Esta acción no se puede deshacer.</p>
              </div>
              <div className="modal-footer">
                <button className="btn btn-secondary" onClick={() => setShowDeleteModal(false)}>
                  Cancelar
                </button>
                <button className="btn btn-danger" onClick={handleDeleteConfirm}>
                  Eliminar
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Tiendas;
