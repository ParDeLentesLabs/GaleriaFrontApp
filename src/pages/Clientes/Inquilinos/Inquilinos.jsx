import { useState, useEffect, useContext, useCallback } from 'react';
import Breadcrumb from '../../../components/Breadcrumb';
import { AuthContext } from '../../../context/AuthContext';
import { mantenimientoService } from '../../../api/services';

const SITUACIONES = ['ACTUAL', 'VENCIDO'];

const EMPTY_FORM = {
  nombre: '',
  situacion: 'ACTUAL',
  ruc: '',
  dni: '',
  representanteLegal: '',
  telefono: '',
  celular: '',
  fax: '',
  direccion: '',
  observaciones: '',
};

function Inquilinos() {
  const authContext = useContext(AuthContext);
  let selectedGaleria = authContext?.selectedGaleria;
  if (!selectedGaleria) {
    try {
      const raw = localStorage.getItem('selectedGaleria');
      if (raw) selectedGaleria = JSON.parse(raw);
    } catch (_) {}
  }

  const [inquilinos, setInquilinos] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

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
    { label: 'Inquilinos', path: '/clientes/inquilinos' },
  ];

  const loadInquilinos = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await mantenimientoService.getPadron();
      setInquilinos(data || []);
    } catch {
      setError('No se pudieron cargar los inquilinos.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (selectedGaleria?.id) {
      loadInquilinos();
    }
  }, [selectedGaleria?.id]);

  const filteredInquilinos = inquilinos.filter((c) => {
    const nombre = (c.nombre || '').toLowerCase();
    const ruc = (c.ruc || '').toLowerCase();
    const term = busqueda.toLowerCase();

    if (term && !nombre.includes(term) && !ruc.includes(term)) return false;
    if (filtroSituacion && c.situacion !== filtroSituacion) return false;
    if (filtroActivo === 'activos' && String(c.activo).toUpperCase() === 'N') return false;
    if (filtroActivo === 'inactivos' && String(c.activo).toUpperCase() !== 'N') return false;
    if ((c.nombre || '').toUpperCase() === 'LIBRE') return false;
    return true;
  });

  const totalPages = Math.max(1, Math.ceil(filteredInquilinos.length / pageSize));
  const currentPage = Math.min(page, totalPages);
  const pagedInquilinos = filteredInquilinos.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  useEffect(() => { setPage(1); }, [busqueda, filtroSituacion, filtroActivo]);

  const handleOpenCreate = () => {
    setEditingId(null);
    setForm({
      nombre: 'Inquilino de Prueba S.A.C.',
      situacion: 'ACTUAL',
      ruc: '20987654321',
      dni: '87654321',
      representanteLegal: 'María García Torres',
      telefono: '014556677',
      celular: '999888777',
      fax: '',
      direccion: 'Jr. Los Olivos 456, Lima',
      observaciones: 'Inquilino de prueba para testing',
    });
    setFormError('');
    setShowModal(true);
  };

  const handleOpenEdit = (c) => {
    setEditingId(c.id);
    setForm({
      nombre: c.nombre || '',
      situacion: c.situacion || 'ACTUAL',
      ruc: c.ruc || '',
      dni: c.dni || '',
      representanteLegal: c.representanteLegal || '',
      telefono: c.telefono || '',
      celular: c.celular || '',
      fax: c.fax || '',
      direccion: c.direccion || '',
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
    nombre: form.nombre.trim(),
    situacion: form.situacion || null,
    ruc: form.ruc.trim() || null,
    dni: form.dni.trim() || null,
    representanteLegal: form.representanteLegal.trim() || null,
    telefono: form.telefono.trim() || null,
    celular: form.celular.trim() || null,
    fax: form.fax.trim() || null,
    direccion: form.direccion.trim() || null,
    observaciones: form.observaciones.trim() || null,
  });

  const handleSave = async () => {
    if (!form.nombre.trim()) {
      setFormError('El nombre del inquilino es obligatorio.');
      return;
    }
    setSaving(true);
    setFormError('');
    try {
      const payload = buildPayload();
      if (editingId) {
        await mantenimientoService.updatePadron(editingId, payload);
        setSuccessMessage('Inquilino actualizado correctamente.');
      } else {
        await mantenimientoService.createPadron(payload);
        setSuccessMessage('Inquilino creado correctamente.');
      }
      setShowModal(false);
      await loadInquilinos();
      setTimeout(() => setSuccessMessage(''), 3000);
    } catch (err) {
      const msg = err?.response?.data?.message || 'Error al guardar el inquilino.';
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
      setSuccessMessage('Inquilino eliminado.');
      await loadInquilinos();
      setTimeout(() => setSuccessMessage(''), 3000);
    } catch {
      setShowDeleteModal(false);
      setError('No se pudo eliminar el inquilino.');
    }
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
          <i className="bi bi-person-vcard me-2"></i>
          Inquilinos
        </h4>
        <button className="btn btn-primary btn-sm" onClick={handleOpenCreate}>
          <i className="bi bi-plus-lg me-1"></i> Nuevo Inquilino
        </button>
      </div>

      {/* Filtros */}
      <div className="row g-2 mb-3">
        <div className="col-md-5">
          <input
            className="form-control form-control-sm"
            placeholder="Buscar por nombre o RUC..."
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
          />
        </div>
        <div className="col-md-3">
          <select className="form-select form-select-sm" value={filtroSituacion} onChange={(e) => setFiltroSituacion(e.target.value)}>
            <option value="">— Todas las situaciones —</option>
            {SITUACIONES.map((s) => <option key={s} value={s}>{s}</option>)}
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
                  <th>Nombre / Razón Social</th>
                  <th>RUC / DNI</th>
                  <th>Representante Legal</th>
                  <th>Teléfono / Celular</th>
                  <th>Situación</th>
                  <th style={{ width: 90 }}>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {pagedInquilinos.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="text-center text-muted py-4">
                      No se encontraron inquilinos con los filtros aplicados.
                    </td>
                  </tr>
                ) : (
                  pagedInquilinos.map((c) => (
                    <tr key={c.id}>
                      <td className="fw-semibold">{c.nombre}</td>
                      <td>
                        {c.ruc && <div><small className="text-muted">RUC: </small>{c.ruc}</div>}
                        {c.dni && <div><small className="text-muted">DNI: </small>{c.dni}</div>}
                        {!c.ruc && !c.dni && <span className="text-muted">—</span>}
                      </td>
                      <td>{c.representanteLegal || <span className="text-muted">—</span>}</td>
                      <td>
                        {c.telefono && <div><small className="text-muted">Tel: </small>{c.telefono}</div>}
                        {c.celular && <div><small className="text-muted">Cel: </small>{c.celular}</div>}
                        {!c.telefono && !c.celular && <span className="text-muted">—</span>}
                      </td>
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
              Mostrando {Math.min((currentPage - 1) * pageSize + 1, filteredInquilinos.length)}–{Math.min(currentPage * pageSize, filteredInquilinos.length)} de {filteredInquilinos.length} inquilino(s)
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
                  {editingId ? 'Editar Inquilino' : 'Nuevo Inquilino'}
                </h5>
                <button className="btn-close" onClick={() => setShowModal(false)} />
              </div>
              <div className="modal-body">
                {formError && <div className="alert alert-danger py-2">{formError}</div>}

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
                  <div className="col-12">
                    <label className="form-label">Observaciones</label>
                    <textarea className="form-control" name="observaciones" value={form.observaciones} onChange={handleChange} rows={3} maxLength={1000} />
                  </div>
                </div>
              </div>
              <div className="modal-footer">
                <button className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancelar</button>
                <button className="btn btn-primary" onClick={handleSave} disabled={saving}>
                  {saving ? <span className="spinner-border spinner-border-sm me-1" /> : null}
                  {editingId ? 'Guardar Cambios' : 'Crear Inquilino'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal Confirmar Eliminar */}
      {showDeleteModal && (
        <div className="modal show d-block" tabIndex="-1" style={{ background: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title text-danger">
                  <i className="bi bi-exclamation-triangle me-2"></i>
                  Confirmar eliminación
                </h5>
                <button className="btn-close" onClick={() => setShowDeleteModal(false)} />
              </div>
              <div className="modal-body">
                ¿Estás seguro de que deseas eliminar al inquilino{' '}
                <strong>{deleteTarget?.nombre}</strong>? Esta acción no se puede deshacer.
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

export default Inquilinos;
