import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import gastosService from '../../../api/services/gastosService';
import planCuentasService from '../../../api/services/planCuentasService';
import './Gastos.css';
import ModalConfirmar from '../../../components/ModalConfirmar';
import { ButtonSpinner } from '../../../components/Spinner';
import { toLocalISODate } from '../../../utils/formatters';
import useAuth from '../../../hooks/useAuth';
import {
  esAdministrador, esSoloConsulta, MOTIVO_SOLO_CONSULTA,
} from '../../../utils/roleUtils';

const MESES = [
  'ENERO','FEBRERO','MARZO','ABRIL','MAYO','JUNIO',
  'JULIO','AGOSTO','SETIEMBRE','OCTUBRE','NOVIEMBRE','DICIEMBRE',
];
const MESES_CODIGO = MESES.map((_, index) => String(index + 1).padStart(2, '0'));
// «Septiembre» también vale: así se escribía antes en los gastos grabados.
const MES_POR_NOMBRE = {
  ...Object.fromEntries(MESES.map((nombre, index) => [nombre, String(index + 1).padStart(2, '0')])),
  SEPTIEMBRE: '09',
};

const today = () => toLocalISODate();
const currentMes = () => String(new Date().getMonth() + 1).padStart(2, '0');
const currentAnno = () => new Date().getFullYear();
const normalizeMes = (value) => {
  const raw = String(value ?? '').trim();
  if (!raw) return currentMes();
  if (MES_POR_NOMBRE[raw.toUpperCase()]) return MES_POR_NOMBRE[raw.toUpperCase()];
  if (/^\d{1,2}$/.test(raw)) return raw.padStart(2, '0');
  return currentMes();
};

const emptyForm = () => ({
  documento: '',
  recibo: '',
  fecha: today(),
  dni: '',
  afiliado: '',
  concepto: '',
  ccodigo: '',
  grupo: '',
  monto: '0.00',
  moneda: 'SOLES',
  mes: currentMes(),
  anno: currentAnno(),
  obs: '',
});

export default function GastosView({ onBack }) {
  const navigate = useNavigate();
  const { user } = useAuth();
  // Consulta (Lector): ve, no graba. Eliminar un gasto: solo la administración (la API lo exige igual).
  const soloConsulta = esSoloConsulta(user);
  const puedeEliminar = esAdministrador(user) && !soloConsulta;
  const motivoSinEliminar = soloConsulta
    ? MOTIVO_SOLO_CONSULTA
    : 'Eliminar un gasto lo hace la administración: el administrador de la galería o el SuperAdmin.';
  const [form, setForm] = useState(emptyForm());
  const [tiposDocumento, setTiposDocumento] = useState([]);
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState(null); // { type: 'success'|'danger', msg }
  const [planConceptos, setPlanConceptos] = useState([]);
  const reciboRef = useRef(null);
  const dniRef = useRef(null);
  const [confirmDlg, setConfirmDlg] = useState({ show: false, titulo: '', mensaje: '', onConfirm: null, danger: false });
  const [cargandoTipos, setCargandoTipos] = useState(true);

  // ── Cargar tipos de documento y plan de cuentas al montar ──────────────────
  useEffect(() => {
    planCuentasService.listar()
      .then(items => setPlanConceptos(items.filter(p => p.tc === 'S')))
      .catch(() => setPlanConceptos([]));
  }, []);

  useEffect(() => {
    setCargandoTipos(true);
    gastosService.getComprobantes()
      .then(list => {
        const tipos = Array.isArray(list) ? list : [];
        setTiposDocumento(tipos);
        if (tipos.length > 0)
          setForm(f => ({ ...f, documento: f.documento || tipos[0] }));
      })
      .catch(() => setTiposDocumento([]))
      .finally(() => setCargandoTipos(false));
  }, []);

  // ── Toast auto-dismiss ──────────────────────────────────────────────────────
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 4000);
    return () => clearTimeout(t);
  }, [toast]);

  const showToast = (type, msg) => setToast({ type, msg });

  // ── Handlers ───────────────────────────────────────────────────────────────
  const handleChange = e => {
    const { name } = e.target;
    // GA-2: el DNI o RUC del proveedor solo lleva dígitos (FoxPro: máscara de 11 números).
    const value = name === 'dni' ? e.target.value.replace(/\D/g, '').slice(0, 11) : e.target.value;
    setForm(f => ({ ...f, [name]: value }));
  };

  // Buscar gasto cuando se sale del campo Recibo
  const handleReciboBuscar = useCallback(async () => {
    const doc = form.documento?.trim();
    const rec = form.recibo?.trim();
    if (!doc || !rec) return;
    try {
      const gasto = await gastosService.getGasto(doc, rec);
      // «Dólares» con tilde (grabado antes del arreglo) o DOLARES: el importe está en la
      // columna de su moneda, o en MontoS si es de los antiguos.
      const enDolares = String(gasto.moneda ?? '').trim().toUpperCase().startsWith('D');
      const monto = enDolares
        ? (Number(gasto.montoD ?? 0) || Number(gasto.montoS ?? 0))
        : (Number(gasto.montoS ?? 0) || Number(gasto.montoD ?? 0));
      setForm(f => ({
        ...f,
        fecha:    gasto.fecha ? gasto.fecha.split('T')[0] : today(),
        dni:      gasto.dNI ?? gasto.dni ?? '',
        afiliado: gasto.afiliado ?? '',
        concepto: gasto.concepto ?? '',
        ccodigo:  gasto.cCodigo ?? gasto.ccodigo ?? '',
        grupo:    gasto.grupo ?? '',
        monto:    monto.toFixed(2),
        moneda:   enDolares ? 'DOLARES' : 'SOLES',
        mes:      normalizeMes(gasto.mes),
        anno:     gasto.anno ?? currentAnno(),
        obs:      gasto.obs ?? '',
      }));
    } catch {
      // No encontrado — dejar campos en blanco (nuevo registro)
    }
  }, [form.documento, form.recibo]);

  const handleReciboKeyDown = e => {
    if (e.key === 'Enter' || e.key === 'Tab') handleReciboBuscar();
  };

  // Buscar afiliado por DNI
  const handleDniBuscar = useCallback(async () => {
    const dni = form.dni?.trim();
    if (!dni) return;
    try {
      const res = await gastosService.getAfiliado(dni);
      if (res.afiliado)
        setForm(f => ({ ...f, afiliado: res.afiliado }));
    } catch {
      // DNI no encontrado — no hacer nada
    }
  }, [form.dni]);

  const handleDniKeyDown = e => {
    if (e.key === 'Enter' || e.key === 'Tab') handleDniBuscar();
  };

  // Selección de concepto → llenar código y grupo
  const handleConceptoChange = e => {
    const val = e.target.value;
    const item = planConceptos.find(p => p.cuenta === val);
    setForm(f => ({
      ...f,
      concepto: val,
      ccodigo:  item?.codigo ?? '',
      grupo:    item?.grupo ?? '',
    }));
  };

  // ── Grabar ─────────────────────────────────────────────────────────────────
  const handleGrabar = async () => {
    if (!form.documento?.trim()) return showToast('danger', 'Seleccione el tipo de documento.');
    if (!form.recibo?.trim())    return showToast('danger', 'Ingrese el número de recibo.');
    const monto = parseFloat(form.monto) || 0;
    if (monto <= 0)              return showToast('danger', 'El monto debe ser mayor a cero.');
    const doc = form.dni?.trim();
    if (doc && doc.length < 8)
      return showToast('danger', 'El documento del proveedor está incompleto: DNI de 8 dígitos, carné de 9 o 10, RUC de 11.');

    setLoading(true);
    try {
      await gastosService.grabar({
        documento: form.documento.trim(),
        recibo:    form.recibo.trim(),
        fecha:     form.fecha,
        dNI:       form.dni || null,
        afiliado:  form.afiliado || null,
        concepto:  form.concepto || null,
        cCodigo:   form.ccodigo || null,
        grupo:     form.grupo || null,
        // Cada importe en la columna de su moneda: en dólares iba a MontoS y el detalle de
        // gastos lo sumaba como soles.
        montoS:    form.moneda === 'DOLARES' ? 0 : monto,
        montoD:    form.moneda === 'DOLARES' ? monto : 0,
        moneda:    form.moneda,
        mes:       normalizeMes(form.mes),
        anno:      form.anno ? parseInt(form.anno) : null,
        obs:       form.obs || null,
      });
      showToast('success', 'Gasto grabado correctamente.');
    } catch (err) {
      showToast('danger', err?.response?.data?.message ?? 'Error al grabar el gasto.');
    } finally {
      setLoading(false);
    }
  };

  // ── Nuevo ──────────────────────────────────────────────────────────────────
  const handleNuevo = () => {
    setForm(f => ({
      ...emptyForm(),
      documento: f.documento,
    }));
  };

  // ── Eliminar ───────────────────────────────────────────────────────────────
  const handleEliminar = () => {
    if (!form.documento?.trim() || !form.recibo?.trim())
      return showToast('danger', 'Debe especificar documento y recibo para eliminar.');
    setConfirmDlg({
      show: true,
      titulo: 'Eliminar gasto',
      mensaje: `¿Eliminar el gasto ${form.documento} N° ${form.recibo}?`,
      danger: true,
      onConfirm: async () => {
        setConfirmDlg(d => ({ ...d, show: false }));
        setLoading(true);
        try {
          await gastosService.eliminar(form.documento.trim(), form.recibo.trim());
          showToast('success', 'Gasto eliminado.');
          handleNuevo();
        } catch (err) {
          showToast('danger', err?.response?.data?.message ?? 'Error al eliminar el gasto.');
        } finally {
          setLoading(false);
        }
      },
    });
  };

  // ── Render ─────────────────────────────────────────────────────────────────
  return (
    <div className="gastos-module container-fluid px-3 pt-2 position-relative">
      {/* Encabezado */}
      <div className="gastos-header d-flex align-items-center mb-3 gap-2">
        {onBack && (
          <button className="btn btn-sm btn-outline-secondary" onClick={onBack} aria-label="Volver" title="Volver">
            <i className="bi bi-arrow-left" />
          </button>
        )}
        <h5 className="mb-0 fw-semibold">
          <i className="bi bi-cash-stack me-2 text-primary" />
          Registro de Gastos
        </h5>
      </div>

      {/* Guía rápida */}
      <div className="alert alert-secondary border-0 py-2 px-3 mb-3 d-flex flex-wrap gap-3 align-items-center" style={{ fontSize: '0.80rem' }}>
        <span className="fw-semibold"><i className="bi bi-lightbulb-fill text-warning me-1" />Uso:</span>
        <span><strong>Nuevo registro:</strong> completa los campos y presiona <em>Grabar</em>.</span>
        <span className="text-muted">·</span>
        <span><strong>Modificar existente:</strong> escribe el N° de Recibo y presiona <kbd>Enter</kbd> — los campos se llenan solos.</span>
        <span className="text-muted">·</span>
        <span><strong>Buscar proveedor por DNI:</strong> ingresa el DNI y presiona <kbd>Enter</kbd>.</span>
      </div>

      {/* Toast */}
      {toast && (
        <div className={`alert alert-${toast.type} alert-dismissible py-2 mb-3`} role="alert">
          {toast.msg}
          <button type="button" className="btn-close" onClick={() => setToast(null)} />
        </div>
      )}

      {/* Formulario */}
      <div className="card shadow-sm gastos-card comprobantes-form-box">
        <div className="card-body">
          <div className="row g-2">

            {/* Tipo documento + Nº Recibo */}
            <div className="col-md-4">
              <label htmlFor="gastos-tipo-documento" className="form-label small mb-1">Tipo Documento</label>
              {/* Campo abierto con sugerencias: el catálogo de tipos de documento puede estar
                  vacío y antes el selector se quedaba en "Cargando..." sin permitir registrar. */}
              <input id="gastos-tipo-documento"
                type="text"
                list="gastos-tipos-documento"
                className="form-control form-control-sm text-uppercase"
                name="documento"
                value={form.documento}
                onChange={handleChange}
                placeholder={cargandoTipos ? 'Cargando...' : 'FACTURA, BOLETA, RECIBO...'}
              />
              <datalist id="gastos-tipos-documento">
                {tiposDocumento.map(d => (
                  <option key={d} value={d} />
                ))}
              </datalist>
            </div>

            <div className="col-md-3">
              <label htmlFor="gastos-no-recibo" className="form-label small mb-1">Nº Recibo</label>
              <input id="gastos-no-recibo"
                ref={reciboRef}
                type="text"
                className="form-control form-control-sm text-uppercase"
                name="recibo"
                value={form.recibo}
                onChange={handleChange}
                onBlur={handleReciboBuscar}
                onKeyDown={handleReciboKeyDown}
                placeholder="Ej: 001-0001"
              />
            </div>

            <div className="col-md-3">
              <label htmlFor="gastos-fecha" className="form-label small mb-1">Fecha</label>
              <input id="gastos-fecha"
                type="date"
                className="form-control form-control-sm"
                name="fecha"
                value={form.fecha}
                onChange={handleChange}
              />
            </div>

            {/* DNI + Proveedor/Afiliado */}
            <div className="col-md-2">
              <label htmlFor="gastos-dni" className="form-label small mb-1">DNI / RUC</label>
              <input id="gastos-dni"
                ref={dniRef}
                type="text"
                className="form-control form-control-sm"
                name="dni"
                value={form.dni}
                onChange={handleChange}
                onBlur={handleDniBuscar}
                onKeyDown={handleDniKeyDown}
                inputMode="numeric"
                maxLength={11}
                placeholder="8 a 11 dígitos"
              />
            </div>

            <div className="col-md-10">
              <label htmlFor="gastos-proveedor-afiliado" className="form-label small mb-1">Proveedor / Afiliado</label>
              <input id="gastos-proveedor-afiliado"
                type="text"
                className="form-control form-control-sm text-uppercase"
                name="afiliado"
                value={form.afiliado}
                onChange={handleChange}
              />
            </div>

            {/* Concepto */}
            <div className="col-md-6">
              <label htmlFor="gastos-concepto" className="form-label small mb-1">Concepto</label>
              <select id="gastos-concepto"
                className="form-select form-select-sm"
                name="concepto"
                value={form.concepto}
                onChange={handleConceptoChange}
              >
                <option value="">-- Seleccione --</option>
                {planConceptos.map(p => (
                  <option key={p.codigo} value={p.cuenta}>{p.cuenta}</option>
                ))}
              </select>
            </div>

            <div className="col-md-3">
              <label htmlFor="gastos-codigo-concepto" className="form-label small mb-1">Código Concepto</label>
              <input id="gastos-codigo-concepto"
                type="text"
                className="form-control form-control-sm"
                name="ccodigo"
                value={form.ccodigo}
                onChange={handleChange}
                readOnly
              />
            </div>

            <div className="col-md-3">
              <label htmlFor="gastos-grupo" className="form-label small mb-1">Grupo</label>
              <input id="gastos-grupo"
                type="text"
                className="form-control form-control-sm"
                name="grupo"
                value={form.grupo}
                onChange={handleChange}
                readOnly
              />
            </div>

            {/* Monto + Moneda */}
            <div className="col-md-3">
              <label htmlFor="gastos-monto" className="form-label small mb-1">Monto</label>
              <input id="gastos-monto"
                type="number"
                className="form-control form-control-sm text-end"
                name="monto"
                value={form.monto}
                onChange={handleChange}
                onFocus={e => e.target.select()}
                min="0"
                step="0.01"
              />
            </div>

            <div className="col-md-3">
              <label htmlFor="gastos-moneda" className="form-label small mb-1">Moneda</label>
              <select id="gastos-moneda"
                className="form-select form-select-sm"
                name="moneda"
                value={form.moneda}
                onChange={handleChange}
              >
                <option value="SOLES">Soles</option>
                <option value="DOLARES">Dólares</option>
              </select>
            </div>

            <div className="col-md-3">
              <label htmlFor="gastos-mes" className="form-label small mb-1">Mes</label>
              <select id="gastos-mes"
                className="form-select form-select-sm"
                name="mes"
                value={form.mes}
                onChange={handleChange}
              >
                {MESES.map((m, i) => (
                  <option key={m} value={MESES_CODIGO[i]}>{m}</option>
                ))}
              </select>
            </div>

            <div className="col-md-3">
              <label htmlFor="gastos-ano" className="form-label small mb-1">Año</label>
              <input id="gastos-ano"
                type="number"
                className="form-control form-control-sm"
                name="anno"
                value={form.anno}
                onChange={handleChange}
                min="2000"
                max="2099"
              />
            </div>

            {/* Observación */}
            <div className="col-12">
              <label htmlFor="gastos-observacion" className="form-label small mb-1">Observación</label>
              <input id="gastos-observacion"
                type="text"
                className="form-control form-control-sm text-uppercase"
                name="obs"
                value={form.obs}
                onChange={handleChange}
                maxLength={200}
              />
            </div>

          </div>

          {/* Botones */}
          <div className="gastos-actions d-flex justify-content-between gap-2 mt-3 flex-wrap">
            <div className="d-flex gap-2 flex-wrap">
              <button
                className="btn btn-primary px-4 fw-semibold border-2"
                style={{ height: '40px' }}
                onClick={handleGrabar}
                disabled={loading || soloConsulta}
                title={soloConsulta ? MOTIVO_SOLO_CONSULTA : undefined}
              >
                {loading ? (
                  <><ButtonSpinner />Grabando...</>
                ) : (
                  <><i className="bi bi-save me-1" />Grabar</>
                )}
              </button>

              <button
                className="btn btn-outline-secondary px-4 fw-semibold border-2"
                style={{ height: '40px' }}
                onClick={handleNuevo}
                disabled={loading || soloConsulta}
                title={soloConsulta ? MOTIVO_SOLO_CONSULTA : undefined}
              >
                <i className="bi bi-file-earmark me-1" />Nuevo
              </button>

              <button
                className="btn btn-outline-danger px-4 fw-semibold border-2"
                style={{ height: '40px' }}
                onClick={handleEliminar}
                disabled={loading || !puedeEliminar}
                title={!puedeEliminar ? motivoSinEliminar : undefined}
              >
                <i className="bi bi-trash me-1" />Eliminar
              </button>
            </div>

            <button
              className="btn btn-outline-info px-4 fw-semibold border-2"
              style={{ height: '40px' }}
              onClick={() => navigate('/reportes/detalle-gastos')}
            >
              <i className="bi bi-bar-chart-line me-2" />Ver Reporte
            </button>
          </div>
          {!puedeEliminar && (
            <p className="small text-muted mt-2 mb-0">
              <i className="bi bi-lock me-1" />{motivoSinEliminar}
            </p>
          )}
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

