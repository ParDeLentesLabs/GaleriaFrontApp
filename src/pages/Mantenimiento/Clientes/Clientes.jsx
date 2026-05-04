import { useState, useEffect, useContext, useCallback } from 'react';
import Breadcrumb from '../../../components/Breadcrumb';
import { AuthContext } from '../../../context/AuthContext';
import { mantenimientoService, pisosEdificioService } from '../../../api/services';

const MONEDAS = ['SOLES', 'DOLARES'];
const SITUACIONES = ['ACTUAL', 'VENCIDO'];

const EMPTY_FORM = {
  puesto: '',
  reg: '',
  pisoId: '',
  pisoTexto: '',
  nombre: '',
  situacion: 'ACTUAL',
  ruc: '',
  dni: '',
  representanteLegal: '',
  telefono: '',
  celular: '',
  fax: '',
  direccion: '',
  metraje: '',
  fechaInicio: '',
  fechaFin: '',
  numeroMeses: '',
  moneda: 'SOLES',
  activo: '',
  libre: '',
  cancelaAlquiler: '',
  cancelaMantenimiento: '',
  upe: '',
  observaciones: '',
};

function Clientes() {
  const authContext = useContext(AuthContext);
  let selectedGaleria = authContext?.selectedGaleria;
  if (!selectedGaleria) {
    try {
      const raw = localStorage.getItem('selectedGaleria');
      if (raw) selectedGaleria = JSON.parse(raw);
    } catch (_) {}
  }

  const [clientes, setClientes] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  const [pisos, setPisos] = useState([]);

  const [busqueda, setBusqueda] = useState('');
  const [filtroSituacion, setFiltroSituacion] = useState('');
  const [filtroActivo, setFiltroActivo] = useState('activos');

  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);

  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const [page, setPage] = useState(1);
  const pageSize = 50;

  const breadcrumbItems = [
    { label: 'Clientes', path: '/clientes' },
    { label: 'Clientes', path: '/clientes/clientes' },
  ];

  const loadClientes = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await mantenimientoService.getPadron();
      setClientes(data || []);
    } catch {
      setError('No se pudieron cargar los clientes.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (selectedGaleria?.id) {
      loadClientes();
      pisosEdificioService.getPisosByGaleria(selectedGaleria.id)
        .then((data) => setPisos((data || []).sort((a, b) => a.numero - b.numero)))
        .catch(() => {});
    }
  }, [selectedGaleria?.id]);

  const filteredClientes = clientes.filter((c) => {
    const nombre = (c.nombre || '').toLowerCase();
    const puesto = (c.puesto || '').toLowerCase();
    const ruc = (c.ruc || '').toLowerCase();
    const term = busqueda.toLowerCase();

    if (term && !nombre.includes(term) && !puesto.includes(term) && !ruc.includes(term)) return false;
    if (filtroSituacion && c.situacion !== filtroSituacion) return false;
    if (filtroActivo === 'activos' && String(c.activo).toUpperCase() === 'N') return false;
    if (filtroActivo === 'inactivos' && String(c.activo).toUpperCase() !== 'N') return false;
    if ((c.nombre || '').toUpperCase() === 'LIBRE') return false;
    return true;
  });

  const totalPages = Math.max(1, Math.ceil(filteredClientes.length / pageSize));
  const currentPage = Math.min(page, totalPages);
  const pagedClientes = filteredClientes.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  useEffect(() => { setPage(1); }, [busqueda, filtroSituacion, filtroActivo]);

  const handleOpenCreate = () => {
    setEditingId(null);
    setForm({
      puesto: 'C-TEST-01',
      reg: '1',
      pisoId: pisos[0]?.pisoId ?? pisos[0]?.id ?? '',
      pisoTexto: 'Piso 1',
      nombre: 'Cliente de Prueba S.A.C.',
      situacion: 'ACTUAL',
      ruc: '20987654321',
      dni: '87654321',
      representanteLegal: 'María García Torres',
      telefono: '014556677',
      celular: '999888777',
      fax: '',
      direccion: 'Jr. Los Olivos 456, Lima',
      metraje: '30',
      fechaInicio: '2026-01-01',
      fechaFin: '2026-12-31',
      numeroMeses: '12',
      moneda: 'SOLES',
      activo: 'S',
      libre: 'N',
      cancelaAlquiler: 'S',
      cancelaMantenimiento: 'S',
      upe: '',
      observaciones: 'Cliente de prueba para testing',
    });
    setFormError('');
    setShowModal(true);
  };

  const handleOpenEdit = (c) => {
    setEditingId(c.id);
    setForm({
      puesto: c.puesto || '',
      reg: c.reg ?? '',
      pisoId: c.pisoId ?? '',
      pisoTexto: c.pisoTexto || '',
      nombre: c.nombre || '',
      situacion: c.situacion || 'ACTUAL',
      ruc: c.ruc || '',
      dni: c.dni || '',
      representanteLegal: c.representanteLegal || '',
      telefono: c.telefono || '',
      celular: c.celular || '',
      fax: c.fax || '',
      direccion: c.direccion || '',
      metraje: c.metraje ?? '',
      fechaInicio: c.fechaInicio ? c.fechaInicio.substring(0, 10) : '',
      fechaFin: c.fechaFin ? c.fechaFin.substring(0, 10) : '',
      numeroMeses: c.numeroMeses ?? '',
      moneda: c.moneda || 'SOLES',
      activo: c.activo != null ? String(c.activo) : '',
      libre: c.libre || '',
      cancelaAlquiler: c.cancelaAlquiler || '',
      cancelaMantenimiento: c.cancelaMantenimiento || '',
      upe: c.upe || '',
      observaciones: c.observaciones || '',
    });
    setFormError('');
    setShowModal(true);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const buildPayload = () => ({
    puesto: form.puesto.trim(),
    reg: form.reg !== '' ? Number(form.reg) : null,
    pisoId: form.pisoId !== '' ? Number(form.pisoId) : null,
    pisoTexto: form.pisoTexto.trim() || null,
    nombre: form.nombre.trim(),
    situacion: form.situacion || null,
    ruc: form.ruc.trim() || null,
    dni: form.dni.trim() || null,
    representanteLegal: form.representanteLegal.trim() || null,
    telefono: form.telefono.trim() || null,
    celular: form.celular.trim() || null,
    fax: form.fax.trim() || null,
    direccion: form.direccion.trim() || null,
    metraje: form.metraje !== '' ? Number(form.metraje) : null,
    fechaInicio: form.fechaInicio || null,
    fechaFin: form.fechaFin || null,
    numeroMeses: form.numeroMeses !== '' ? Number(form.numeroMeses) : null,
    moneda: form.moneda || null,
    activo: form.activo || null,
    libre: form.libre || null,
    cancelaAlquiler: form.cancelaAlquiler || null,
    cancelaMantenimiento: form.cancelaMantenimiento || null,
    upe: form.upe.trim() || null,
    observaciones: form.observaciones.trim() || null,
  });

  const handleSave = async () => {
    if (!form.nombre.trim()) {
      setFormError('El nombre del cliente es obligatorio.');
      return;
    }
    if (!form.puesto.trim()) {
      setFormError('El código de tienda (puesto) es obligatorio.');
      return;
    }
    setSaving(true);
    setFormError('');
    try {
      const payload = buildPayload();
      if (editingId) {
        await mantenimientoService.updatePadron(editingId, payload);
        setSuccessMessage('Cliente actualizado correctamente.');
      } else {
        await mantenimientoService.createPadron(payload);
        setSuccessMessage('Cliente creado correctamente.');
      }
      setShowModal(false);
      await loadClientes();
      setTimeout(() => setSuccessMessage(''), 3000);
    } catch (err) {
      const msg = err?.response?.data?.message || 'Error al guardar el cliente.';
      setFormError(msg);
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteClick = (c) => {
    setDeleteTarget(c);
    setShowDeleteModal(true);
  };

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return;
    try {
      await mantenimientoService.deletePadron(deleteTarget.id);
      setShowDeleteModal(false);
      setDeleteTarget(null);
      setSuccessMessage('Cliente eliminado.');
      await loadClientes();
      setTimeout(() => setSuccessMessage(''), 3000);
    } catch {
      setShowDeleteModal(false);
      setError('No se pudo eliminar el cliente.');
    }
  };

  const pisoNombre = (pisoId) => {
    const p = pisos.find((x) => (x.pisoId ?? x.id) === pisoId);
    return p ? p.nombre : `Piso ${pisoId}`;
  };

  if (!selectedGaleria) {
    return (
      <div className="container-fluid p-4">
        <div className="alert alert-warning">Selecciona una galería primero.</div>
      </div>
    );
  }

  return (
    <div className="container-fluid p-4">
      <Breadcrumb items={breadcrumbItems} />

      <div className="d-flex align-items-center justify-content-between mb-3">
        <h4 className="mb-0">
          <i className="bi bi-people me-2"></i>
          Clientes / Inquilinos
        </h4>
        <button className="btn btn-primary btn-sm" onClick={handleOpenCreate}>
          <i className="bi bi-plus-lg me-1"></i> Nuevo Cliente
        </button>
      </div>

      {/* Filtros */}
      <div className="row g-2 mb-3">
        <div className="col-md-5">
          <input
            className="form-control form-control-sm"
            placeholder="Buscar por nombre, tienda o RUC..."
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
          />
        </div>
        <div className="col-md-3">
          <select className="form-select form-select-sm" value={filtroSituacion} onChange={(e) => setFiltroSituacion(e.target.value)}>
            <option value="">— Todas las situaciones —</option>
            <option value="ACTUAL">ACTUAL</option>
            <option value="VENCIDO">VENCIDO</option>
          </select>
        </div>
        <div className="col-md-3">
          <select className="form-select form-select-sm" value={filtroActivo} onChange={(e) => setFiltroActivo(e.target.value)}>
            <option value="activos">Solo activos</option>
            <option value="inactivos">Solo inactivos</option>
            <option value="todos">Todos</option>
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
        <>
          <div className="table-responsive">
            <table className="table table-sm table-hover table-bordered align-middle">
              <thead className="table-dark">
                <tr>
                  <th>Tienda</th>
                  <th>Nombre / Razón Social</th>
                  <th>RUC / DNI</th>
                  <th>Piso</th>
                  <th>Contrato</th>
                  <th>Moneda</th>
                  <th>Situación</th>
                  <th style={{ width: 90 }}>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {pagedClientes.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="text-center text-muted py-4">
                      No se encontraron clientes con los filtros aplicados.
                    </td>
                  </tr>
                ) : (
                  pagedClientes.map((c) => (
                    <tr key={c.id}>
                      <td className="fw-semibold">{c.puesto}</td>
                      <td>{c.nombre}</td>
                      <td>
                        {c.ruc && <div><small className="text-muted">RUC: </small>{c.ruc}</div>}
                        {c.dni && <div><small className="text-muted">DNI: </small>{c.dni}</div>}
                        {!c.ruc && !c.dni && <span className="text-muted">—</span>}
                      </td>
                      <td>
                        {c.pisoId ? pisoNombre(c.pisoId) : (c.pisoTexto || c.piso || <span className="text-muted">—</span>)}
                      </td>
                      <td>
                        {c.fechaInicio || c.fechaFin ? (
                          <small>
                            {c.fechaInicio ? c.fechaInicio.substring(0, 10) : '?'} →{' '}
                            {c.fechaFin ? c.fechaFin.substring(0, 10) : '?'}
                          </small>
                        ) : <span className="text-muted">—</span>}
                      </td>
                      <td>{c.moneda || '—'}</td>
                      <td>
                        <span className={`badge ${c.situacion === 'ACTUAL' ? 'bg-success' : 'bg-secondary'}`}>
                          {c.situacion || '—'}
                        </span>
                      </td>
                      <td>
                        <button
                          className="btn btn-outline-primary btn-sm me-1"
                          title="Editar"
                          onClick={() => handleOpenEdit(c)}
                        >
                          <i className="bi bi-pencil"></i>
                        </button>
                        <button
                          className="btn btn-outline-danger btn-sm"
                          title="Eliminar"
                          onClick={() => handleDeleteClick(c)}
                        >
                          <i className="bi bi-trash"></i>
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Paginación */}
          <div className="d-flex align-items-center justify-content-between">
            <small className="text-muted">
              Mostrando {Math.min((currentPage - 1) * pageSize + 1, filteredClientes.length)}–{Math.min(currentPage * pageSize, filteredClientes.length)} de {filteredClientes.length} cliente(s)
            </small>
            {totalPages > 1 && (
              <nav>
                <ul className="pagination pagination-sm mb-0">
                  <li className={`page-item ${currentPage === 1 ? 'disabled' : ''}`}>
                    <button className="page-link" onClick={() => setPage((p) => Math.max(1, p - 1))}>‹</button>
                  </li>
                  {Array.from({ length: Math.min(totalPages, 7) }, (_, i) => {
                    const p = currentPage <= 4 ? i + 1 : currentPage - 3 + i;
                    if (p < 1 || p > totalPages) return null;
                    return (
                      <li key={p} className={`page-item ${p === currentPage ? 'active' : ''}`}>
                        <button className="page-link" onClick={() => setPage(p)}>{p}</button>
                      </li>
                    );
                  })}
                  <li className={`page-item ${currentPage === totalPages ? 'disabled' : ''}`}>
                    <button className="page-link" onClick={() => setPage((p) => Math.min(totalPages, p + 1))}>›</button>
                  </li>
                </ul>
              </nav>
            )}
          </div>
        </>
      )}

      {/* Modal Crear / Editar */}
      {showModal && (
        <div className="modal show d-block" tabIndex="-1" style={{ background: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog modal-lg modal-dialog-scrollable">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">
                  <i className="bi bi-person me-2"></i>
                  {editingId ? 'Editar Cliente' : 'Nuevo Cliente'}
                </h5>
                <button className="btn-close" onClick={() => setShowModal(false)} />
              </div>
              <div className="modal-body">
                {formError && <div className="alert alert-danger py-2">{formError}</div>}

                <h6 className="text-muted border-bottom pb-1 mb-3">Datos del local</h6>
                <div className="row g-3">
                  <div className="col-md-4">
                    <label className="form-label">Tienda (Puesto) <span className="text-danger">*</span></label>
                    <input className="form-control" name="puesto" value={form.puesto} onChange={handleChange} maxLength={20} placeholder="Ej: A-101" />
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
                    <input className="form-control" name="pisoTexto" value={form.pisoTexto} onChange={handleChange} maxLength={100} placeholder="Ej: Piso 2, Semisótano..." />
                  </div>
                  <div className="col-md-4">
                    <label className="form-label">Metraje (m²)</label>
                    <input className="form-control" name="metraje" type="number" step="0.01" value={form.metraje} onChange={handleChange} />
                  </div>
                  <div className="col-md-4">
                    <label className="form-label">UPE</label>
                    <input className="form-control" name="upe" value={form.upe} onChange={handleChange} maxLength={20} />
                  </div>
                </div>

                <h6 className="text-muted border-bottom pb-1 mb-3 mt-4">Datos del inquilino</h6>
                <div className="row g-3">
                  <div className="col-md-8">
                    <label className="form-label">Nombre / Razón Social <span className="text-danger">*</span></label>
                    <input className="form-control" name="nombre" value={form.nombre} onChange={handleChange} maxLength={200} />
                  </div>
                  <div className="col-md-4">
                    <label className="form-label">Situación</label>
                    <select className="form-select" name="situacion" value={form.situacion} onChange={handleChange}>
                      {SITUACIONES.map((s) => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </div>
                  <div className="col-md-4">
                    <label className="form-label">RUC</label>
                    <input className="form-control" name="ruc" value={form.ruc} onChange={handleChange} maxLength={20} />
                  </div>
                  <div className="col-md-4">
                    <label className="form-label">DNI</label>
                    <input className="form-control" name="dni" value={form.dni} onChange={handleChange} maxLength={20} />
                  </div>
                  <div className="col-md-4">
                    <label className="form-label">Representante Legal</label>
                    <input className="form-control" name="representanteLegal" value={form.representanteLegal} onChange={handleChange} maxLength={200} />
                  </div>
                  <div className="col-md-4">
                    <label className="form-label">Teléfono</label>
                    <input className="form-control" name="telefono" value={form.telefono} onChange={handleChange} maxLength={50} />
                  </div>
                  <div className="col-md-4">
                    <label className="form-label">Celular</label>
                    <input className="form-control" name="celular" value={form.celular} onChange={handleChange} maxLength={50} />
                  </div>
                  <div className="col-md-4">
                    <label className="form-label">Fax</label>
                    <input className="form-control" name="fax" value={form.fax} onChange={handleChange} maxLength={50} />
                  </div>
                  <div className="col-12">
                    <label className="form-label">Dirección</label>
                    <input className="form-control" name="direccion" value={form.direccion} onChange={handleChange} maxLength={500} />
                  </div>
                </div>

                <h6 className="text-muted border-bottom pb-1 mb-3 mt-4">Contrato</h6>
                <div className="row g-3">
                  <div className="col-md-3">
                    <label className="form-label">Fecha Inicio</label>
                    <input className="form-control" name="fechaInicio" type="date" value={form.fechaInicio} onChange={handleChange} />
                  </div>
                  <div className="col-md-3">
                    <label className="form-label">Fecha Fin</label>
                    <input className="form-control" name="fechaFin" type="date" value={form.fechaFin} onChange={handleChange} />
                  </div>
                  <div className="col-md-3">
                    <label className="form-label">N° Meses</label>
                    <input className="form-control" name="numeroMeses" type="number" value={form.numeroMeses} onChange={handleChange} />
                  </div>
                  <div className="col-md-3">
                    <label className="form-label">Moneda</label>
                    <select className="form-select" name="moneda" value={form.moneda} onChange={handleChange}>
                      {MONEDAS.map((m) => <option key={m} value={m}>{m}</option>)}
                    </select>
                  </div>
                  <div className="col-md-3">
                    <label className="form-label">Cancela Alquiler</label>
                    <input className="form-control" name="cancelaAlquiler" value={form.cancelaAlquiler} onChange={handleChange} maxLength={10} />
                  </div>
                  <div className="col-md-3">
                    <label className="form-label">Cancela Mant.</label>
                    <input className="form-control" name="cancelaMantenimiento" value={form.cancelaMantenimiento} onChange={handleChange} maxLength={10} />
                  </div>
                  <div className="col-md-3">
                    <label className="form-label">Libre</label>
                    <input className="form-control" name="libre" value={form.libre} onChange={handleChange} maxLength={5} />
                  </div>
                  <div className="col-md-3">
                    <label className="form-label">Activo</label>
                    <select className="form-select" name="activo" value={form.activo} onChange={handleChange}>
                      <option value="">— Sin definir —</option>
                      <option value="S">S — Activo</option>
                      <option value="N">N — Inactivo</option>
                    </select>
                  </div>
                  <div className="col-12">
                    <label className="form-label">Observaciones</label>
                    <textarea className="form-control" name="observaciones" rows={2} value={form.observaciones} onChange={handleChange} />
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
                  ¿Estás seguro de que deseas eliminar al cliente{' '}
                  <strong>{deleteTarget.nombre}</strong> (Tienda: {deleteTarget.puesto})?
                </p>
                <p className="text-muted small">Esta acción no se puede deshacer.</p>
              </div>
              <div className="modal-footer">
                <button className="btn btn-secondary" onClick={() => setShowDeleteModal(false)}>Cancelar</button>
                <button className="btn btn-danger" onClick={handleDeleteConfirm}>Eliminar</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Clientes;
