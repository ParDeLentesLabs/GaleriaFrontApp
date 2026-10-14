import React from 'react';
import { ButtonSpinner } from '../../../../components/Spinner';
import TiendaSelector from './TiendaSelector';
import InquilinoSelector from './InquilinoSelector';

const MONEDAS = ['Soles', 'Dólares'];

const fechaCorta = (iso) => {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(iso ?? ''));
  return m ? `${m[3]}/${m[2]}/${m[1]}` : '';
};

// Fecha de hoy 'AAAA-MM-DD' (local): un contrato siguiente que empieza después de hoy queda A FUTURO.
const hoyIso = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

export default function ModalAsignacion({
  show, onHide, onSave,
  form, onChange, error, saving,
  inquilinos, editRow,
  tiendaFilter, onTiendaFilterChange, filteredTiendas, onTiendaSelect,
  pisosOptions, onPisoChange,
  onBuscarPadron, searchingPadron,
  isInquilinoReadOnly, tiendaOcupada,
  confirmaSiguiente, onConfirmaSiguiente, onAmpliar,
}) {
  if (!show) return null;

  const titulo   = editRow ? `Editar Contrato — ${editRow.puesto}` : 'Nuevo Contrato';
  const desdeCat = !!form.tiendaId; // vino del catálogo
  const conInquilino = String(form.inquilinoId ?? '').trim() !== ''; // ya se eligió a quién va el contrato
  // Alta en tienda ocupada: el contrato nuevo es el siguiente. Todo contrato nuevo que empieza después de hoy queda
  // A FUTURO, también en una tienda libre (así lo decide el servidor).
  const siguiente = !editRow && !!tiendaOcupada;
  const nuevoAFuturo = !editRow && !!form.fechaInicio && form.fechaInicio > hoyIso();
  // Al editar, sumar meses a mano no deja documento ni cuotas: se ofrece la adenda o un contrato nuevo.
  const sumaMeses = !!editRow && !!onAmpliar
    && Number(form.numeroMeses) > Number(editRow.numeroMeses ?? 0)
    && Number(editRow.numeroMeses ?? 0) > 0;
  const situacionEditable = ['ACTUAL', 'VENCIDO', 'LIBRE'];
  if (editRow && String(form.situacion ?? '').toUpperCase() === 'FUTURO') situacionEditable.unshift('FUTURO');

  return (
    <div className="modal show d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(0,0,0,0.55)', fontSize: '0.83rem' }}>
      <div className="modal-dialog modal-xl modal-dialog-centered modal-dialog-scrollable">
        <div className="modal-content">

          {/* Header */}
          <div className="modal-header bg-primary text-white py-2">
            <h5 className="modal-title fw-semibold" style={{ fontSize: '0.95rem' }}>
              <i className="bi bi-file-earmark-text me-2" />{titulo}
            </h5>
            <button type="button" className="btn-close btn-close-white" onClick={onHide} />
          </div>

          {/* Body */}
          <div className="modal-body bg-light" style={{ overflowY: 'auto' }}>

            {error && (
              <div className="alert alert-danger py-2 mb-3">
                <i className="bi bi-exclamation-circle-fill me-1" />{error}
              </div>
            )}

            {/* Alerta: tienda ya ocupada → el contrato nuevo es el siguiente */}
            {siguiente && (
              <div className="alert alert-warning py-2 mb-3 d-flex align-items-start gap-2">
                <i className="bi bi-exclamation-triangle-fill fs-5 flex-shrink-0 mt-1" />
                <div>
                  <div>
                    <strong>La tienda ya tiene contrato</strong>
                    {tiendaOcupada.situacion?.toUpperCase() === 'FUTURO' ? ' firmado a futuro' : ' vigente'} con{' '}
                    <strong>{tiendaOcupada.nombre}</strong>
                    {tiendaOcupada.reg ? ` (Reg ${tiendaOcupada.reg})` : ''}
                    {tiendaOcupada.fechaFin ? <> hasta el <strong>{fechaCorta(tiendaOcupada.fechaFin)}</strong></> : ''}.
                  </div>
                  {tiendaOcupada.errorConsulta && (
                    <div className="mt-1 text-danger">
                      No se pudo consultar hasta cuándo va ese contrato: revise la fecha de inicio. Al guardar, el sistema
                      vuelve a comprobar que no se cruce con él.
                    </div>
                  )}
                  <div className="mt-1">
                    Este es un contrato nuevo, aparte de ese: empieza
                    {tiendaOcupada.inicioSiguiente ? <> el <strong>{fechaCorta(tiendaOcupada.inicioSiguiente)}</strong></> : ' el día en que aquel termina'} o
                    después. Si empieza después de hoy queda <strong>A FUTURO</strong> y ese día pasa solo a ACTUAL. Para
                    sumar meses al contrato vigente use <strong>«Ampliar o renovar»</strong> en la lista.
                  </div>
                  <div className="form-check mt-2 mb-0">
                    <input className="form-check-input" type="checkbox" id="modal-asignacion-confirma-siguiente"
                      checked={!!confirmaSiguiente} onChange={(e) => onConfirmaSiguiente?.(e.target.checked)} />
                    <label className="form-check-label fw-semibold" htmlFor="modal-asignacion-confirma-siguiente">
                      Entendido: registrar un contrato nuevo para esta tienda.
                    </label>
                  </div>
                </div>
              </div>
            )}

            {/* Al editar: sumar meses a mano o con documento */}
            {sumaMeses && (
              <div className="alert alert-info py-2 mb-3 d-flex align-items-start gap-2">
                <i className="bi bi-info-circle-fill fs-5 flex-shrink-0 mt-1" />
                <div className="flex-grow-1">
                  Está sumando meses al contrato a mano: no se genera documento ni las cuotas de esos meses.
                  Para que quede una adenda de ampliación (o un contrato nuevo a continuación) con sus cuotas, use
                  {' '}<strong>«Ampliar o renovar»</strong>.
                  <div className="mt-2">
                    <button type="button" className="btn btn-sm btn-outline-primary" onClick={onAmpliar}>
                      <i className="bi bi-file-earmark-plus me-1" />Ampliar o renovar…
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* ── Sección 1: Tienda e Inquilino ── */}
            <div className="bg-white p-3 rounded mb-3 shadow-sm">
              <h6 className="fw-bold text-primary mb-3 pb-2 border-bottom">
                <i className="bi bi-shop me-2" />TIENDA E INQUILINO
              </h6>
              <div className="row g-3">

                {/* Selector de tienda — solo en nuevo */}
                {!editRow && (
                  <div className="col-12">
                    <label className="form-label fw-semibold small mb-2">
                      <i className="bi bi-shop me-1 text-primary" />
                      SELECCIONAR TIENDA
                      {form.tiendaId && <span className="badge bg-primary ms-2" style={{ fontSize: '0.65rem' }}>SELECCIONADA</span>}
                    </label>
                    <TiendaSelector
                      value={form.tiendaId}
                      filter={tiendaFilter}
                      onFilterChange={onTiendaFilterChange}
                      filteredTiendas={filteredTiendas}
                      onSelect={onTiendaSelect}
                    />
                  </div>
                )}

                {/* Selector inquilino */}
                <div className="col-12">
                  <label className="form-label fw-semibold small mb-2">
                    <i className="bi bi-person me-1 text-success" />
                    INQUILINO
                    {form.inquilinoId && <span className="badge bg-success ms-2" style={{ fontSize: '0.65rem' }}>SELECCIONADO</span>}
                    {!editRow && !form.inquilinoId && (
                      <small className="text-muted fw-normal ms-2">— Al seleccionar se autocompletan sus datos</small>
                    )}
                  </label>
                  <InquilinoSelector
                    value={form.inquilinoId}
                    inquilinos={inquilinos}
                    onChange={onChange}
                  />
                </div>

                {/* Número de tienda (el puesto) */}
                <div className="col-md-2">
                  <label htmlFor="modal-asignacion-codigo" className="form-label fw-semibold small mb-1">
                    NÚMERO DE TIENDA <span className="text-danger">*</span>
                  </label>
                  <input id="modal-asignacion-codigo"
                    name="puesto"
                    className="form-control form-control-sm text-uppercase fw-semibold"
                    value={form.puesto}
                    onChange={onChange}
                    disabled={!!editRow || desdeCat}
                    maxLength={20}
                    placeholder="Ej: 809"
                  />
                </div>

                {/* RUC + buscar */}
                <div className="col-md-3">
                  <label htmlFor="modal-asignacion-ruc" className="form-label fw-semibold small mb-1">RUC:</label>
                  <div className="input-group input-group-sm">
                    <input id="modal-asignacion-ruc"
                      name="ruc" type="text"
                      className="form-control form-control-sm"
                      value={form.ruc} onChange={onChange}
                      inputMode="numeric" maxLength={11} placeholder="11 dígitos"
                    />
                    <button type="button" className="btn btn-outline-primary btn-sm"
                      onClick={() => onBuscarPadron('RUC')} disabled={searchingPadron} title="Buscar en padrón">
                      {searchingPadron ? <ButtonSpinner /> : <i className="bi bi-search" />}
                    </button>
                  </div>
                </div>

                {/* DNI + buscar */}
                <div className="col-md-3">
                  <label htmlFor="modal-asignacion-dni" className="form-label fw-semibold small mb-1">DNI:</label>
                  <div className="input-group input-group-sm">
                    <input id="modal-asignacion-dni"
                      name="dni" type="text"
                      className="form-control form-control-sm"
                      value={form.dni} onChange={onChange}
                      inputMode="numeric" maxLength={8} placeholder="8 dígitos"
                    />
                    <button type="button" className="btn btn-outline-primary btn-sm"
                      onClick={() => onBuscarPadron('DNI')} disabled={searchingPadron} title="Buscar en padrón">
                      {searchingPadron ? <ButtonSpinner /> : <i className="bi bi-search" />}
                    </button>
                  </div>
                </div>

                {/* Nombre / razón social de quien alquila: sale del inquilino elegido; el nombre del local no se usa aquí */}
                <div className="col-md-10">
                  <label htmlFor="modal-asignacion-nombre-razon-social" className="form-label fw-semibold small mb-1">
                    NOMBRE / RAZÓN SOCIAL <span className="text-danger">*</span>
                  </label>
                  <input id="modal-asignacion-nombre-razon-social"
                    name="nombre"
                    className="form-control form-control-sm text-uppercase"
                    value={form.nombre} onChange={onChange}
                    readOnly={isInquilinoReadOnly && !editRow && !!form.nombre}
                    maxLength={100}
                  />
                  <small className="text-muted">
                    {conInquilino
                      ? 'Es el nombre del inquilino elegido.'
                      : 'Elija un inquilino arriba o escriba aquí el nombre o la razón social de quien alquila (no el nombre del local).'}
                  </small>
                </div>
              </div>
            </div>

            {/* ── Sección 2: Fechas y condiciones ── */}
            <div className="bg-white p-3 rounded mb-3 shadow-sm">
              <h6 className="fw-bold text-primary mb-3 pb-2 border-bottom">
                <i className="bi bi-calendar-range me-2" />FECHAS Y CONDICIONES DEL CONTRATO
              </h6>
              <div className="row g-2">
                <div className="col-md-3">
                  <label htmlFor="modal-asignacion-fecha-inicio" className="form-label fw-semibold small mb-1">FECHA INICIO:</label>
                  <input id="modal-asignacion-fecha-inicio" name="fechaInicio" type="date" className="form-control form-control-sm"
                    value={form.fechaInicio} onChange={onChange} />
                </div>
                <div className="col-md-3">
                  <label htmlFor="modal-asignacion-fecha-fin" className="form-label fw-semibold small mb-1">FECHA FIN:</label>
                  <input id="modal-asignacion-fecha-fin" name="fechaFin" type="date" className="form-control form-control-sm"
                    value={form.fechaFin} onChange={onChange} />
                </div>
                <div className="col-md-2">
                  <label htmlFor="modal-asignacion-n-meses" className="form-label fw-semibold small mb-1">N° MESES:</label>
                  <input id="modal-asignacion-n-meses"
                    name="numeroMeses" type="number"
                    className="form-control form-control-sm text-end"
                    value={form.numeroMeses} onChange={onChange}
                    min="1" step="1"
                    title="Al cambiar meses se recalcula la fecha fin. Al cambiar las fechas se recalcula los meses."
                  />
                  <small className="text-muted">Meses ↔ Fechas se sincronizan.</small>
                </div>
                <div className="col-md-2">
                  <label htmlFor="modal-asignacion-pago-mensual" className="form-label fw-semibold small mb-1">PAGO MENSUAL:</label>
                  <input id="modal-asignacion-pago-mensual" name="pagoMensual" type="number" className="form-control form-control-sm text-end"
                    value={form.pagoMensual} onChange={onChange} min="0" step="0.01" placeholder="Monto" />
                </div>
                <div className="col-md-2">
                  <label htmlFor="modal-asignacion-moneda" className="form-label fw-semibold small mb-1">MONEDA:</label>
                  <select id="modal-asignacion-moneda" name="moneda" className="form-select form-select-sm" value={form.moneda} onChange={onChange}>
                    {MONEDAS.map(m => <option key={m} value={m}>{m}</option>)}
                  </select>
                </div>

                {/* Metraje — readonly desde tienda */}
                <div className="col-md-2">
                  <label htmlFor="modal-asignacion-metraje-m2" className="form-label fw-semibold small mb-1">METRAJE (m²):</label>
                  <input id="modal-asignacion-metraje-m2"
                    name="metraje"
                    className="form-control form-control-sm text-end"
                    value={form.metraje || '—'}
                    readOnly
                    tabIndex={-1}
                    style={{ backgroundColor: '#f8f9fa', cursor: 'default' }}
                    title="Dato fijo de la tienda"
                  />
                </div>

                {/* Piso — readonly desde tienda */}
                <div className="col-md-3">
                  <label htmlFor="modal-asignacion-piso" className="form-label fw-semibold small mb-1">PISO:</label>
                  {desdeCat || form.pisoTexto ? (
                    <input id="modal-asignacion-piso"
                      className="form-control form-control-sm"
                      value={form.pisoTexto || '—'}
                      readOnly tabIndex={-1}
                      style={{ backgroundColor: '#f8f9fa', cursor: 'default' }}
                      title="Asignado desde la tienda"
                    />
                  ) : (
                    <select name="pisoId" className="form-select form-select-sm"
                      value={form.pisoId} onChange={onPisoChange}>
                      <option value="">Seleccionar...</option>
                      {(pisosOptions || []).map(p => (
                        <option key={p.value} value={p.value}>{p.label}</option>
                      ))}
                    </select>
                  )}
                </div>

                {/* Situación — siempre ACTUAL para nuevo */}
                <div className="col-md-2">
                  <label htmlFor="modal-asignacion-situacion" className="form-label fw-semibold small mb-1">SITUACIÓN:</label>
                  {editRow ? (
                    <select id="modal-asignacion-situacion" name="situacion" className="form-select form-select-sm" value={form.situacion} onChange={onChange}>
                      {situacionEditable.map(s => (
                        <option key={s} value={s}>{s === 'FUTURO' ? 'A FUTURO' : s}</option>
                      ))}
                    </select>
                  ) : (
                    <div className="form-control form-control-sm d-flex align-items-center"
                      style={{ backgroundColor: '#f8f9fa', cursor: 'default' }}>
                      {nuevoAFuturo
                        ? <span className="badge bg-warning text-dark">A FUTURO</span>
                        : <span className="badge bg-success">ACTUAL</span>}
                      <small className="text-muted ms-2">
                        {nuevoAFuturo ? `desde el ${fechaCorta(form.fechaInicio)}` : 'nuevo contrato'}
                      </small>
                    </div>
                  )}
                </div>

                <div className="col-12">
                  <label htmlFor="modal-asignacion-observaciones" className="form-label fw-semibold small mb-1">OBSERVACIONES:</label>
                  <input id="modal-asignacion-observaciones" name="observaciones" className="form-control form-control-sm"
                    value={form.observaciones} onChange={onChange} maxLength={200} />
                </div>
              </div>
            </div>

            {/* ── Sección 3: Contacto ── */}
            <div className="bg-white p-3 rounded mb-3 shadow-sm">
              <h6 className="fw-bold text-primary mb-3 pb-2 border-bottom">
                <i className="bi bi-telephone me-2" />DATOS DE CONTACTO
              </h6>
              <div className="row g-2">
                <div className="col-md-4">
                  <label htmlFor="modal-asignacion-telefono" className="form-label fw-semibold small mb-1">TELÉFONO:</label>
                  <input id="modal-asignacion-telefono" name="telefono" className="form-control form-control-sm" value={form.telefono}
                    onChange={onChange} inputMode="numeric" maxLength={15} />
                </div>
                <div className="col-md-4">
                  <label htmlFor="modal-asignacion-celular" className="form-label fw-semibold small mb-1">CELULAR:</label>
                  <input id="modal-asignacion-celular" name="celular" className="form-control form-control-sm" value={form.celular}
                    onChange={onChange} inputMode="numeric" maxLength={15} />
                </div>
                <div className="col-md-4">
                  <label htmlFor="modal-asignacion-fax" className="form-label fw-semibold small mb-1">FAX:</label>
                  <input id="modal-asignacion-fax" name="fax" className="form-control form-control-sm" value={form.fax}
                    onChange={onChange} inputMode="numeric" maxLength={15} />
                </div>
                <div className="col-md-6">
                  <label htmlFor="modal-asignacion-rep-legal" className="form-label fw-semibold small mb-1">REP. LEGAL:</label>
                  <input id="modal-asignacion-rep-legal" name="representanteLegal" className="form-control form-control-sm text-uppercase"
                    value={form.representanteLegal} onChange={onChange} maxLength={100} />
                </div>
                <div className="col-md-6">
                  <label htmlFor="modal-asignacion-direccion" className="form-label fw-semibold small mb-1">DIRECCIÓN:</label>
                  <input id="modal-asignacion-direccion" name="direccion" className="form-control form-control-sm" value={form.direccion}
                    onChange={onChange} maxLength={200} />
                </div>
                <div className="col-md-4">
                  <label htmlFor="modal-asignacion-n-carnet-extra" className="form-label fw-semibold small mb-1">N° CARNET EXTRA:</label>
                  <input id="modal-asignacion-n-carnet-extra" name="carnetExtra" className="form-control form-control-sm" value={form.carnetExtra}
                    onChange={onChange} maxLength={50}
                    title="Carnet del cliente — se autocompleta al seleccionar inquilino" />
                </div>
              </div>
            </div>

            {/* ── Sección 4: Info administrativa — readonly desde tienda ── */}
            <div className="bg-white p-3 rounded mb-3 shadow-sm">
              <h6 className="fw-bold text-primary mb-2 pb-2 border-bottom">
                <i className="bi bi-archive me-2" />INFORMACIÓN ADMINISTRATIVA
                {desdeCat && <small className="text-muted fw-normal ms-2">(datos de la tienda)</small>}
              </h6>
              <div className="row g-2">
                {[
                  { label: 'N° PARTIDA ELECTRÓNICA', name: 'partidaElectronica' },
                  { label: 'U.P.E.',                 name: 'upe' },
                ].map(({ label, name }) => (
                  <div className="col-md-4" key={name}>
                    <label className="form-label fw-semibold small mb-1" htmlFor={`asignacion-${name}`}>{label}:</label>
                    <input
                      id={`asignacion-${name}`}
                      name={name}
                      className="form-control form-control-sm"
                      value={form[name]}
                      onChange={desdeCat ? undefined : onChange}
                      readOnly={desdeCat}
                      tabIndex={desdeCat ? -1 : undefined}
                      style={desdeCat ? { backgroundColor: '#f8f9fa', cursor: 'default' } : {}}
                      placeholder={desdeCat ? '—' : ''}
                    />
                  </div>
                ))}
              </div>
            </div>

            {/* ── Sección 5: Estado ── */}
            <div className="bg-white p-3 rounded mb-3 shadow-sm">
              <h6 className="fw-bold text-primary mb-3 pb-2 border-bottom">
                <i className="bi bi-toggles me-2" />ESTADO
              </h6>
              {desdeCat && !editRow ? (
                /* Cuando viene del catálogo: mostrar como info derivada */
                <div className="row g-2">
                  <div className="col-md-4">
                    <label className="form-label fw-semibold small mb-1">TIENDA:</label>
                    <div>
                      {tiendaOcupada ? (
                        <span className="badge bg-danger px-3 py-2">
                          <i className="bi bi-lock-fill me-1" />OCUPADA
                        </span>
                      ) : (
                        <span className="badge bg-success px-3 py-2">
                          <i className="bi bi-door-open me-1" />LIBRE
                        </span>
                      )}
                      {tiendaOcupada && (
                        <small className="d-block text-muted mt-1">
                          Contrato {tiendaOcupada.situacion?.toUpperCase() === 'FUTURO' ? 'a futuro' : 'vigente'} con
                          {' '}<strong>{tiendaOcupada.nombre}</strong>
                          {tiendaOcupada.fechaFin ? ` hasta el ${fechaCorta(tiendaOcupada.fechaFin)}` : ''}.
                          Este contrato empieza {tiendaOcupada.inicioSiguiente ? `el ${fechaCorta(tiendaOcupada.inicioSiguiente)} o después` : 'cuando aquel termina'}.
                        </small>
                      )}
                    </div>
                  </div>
                  <div className="col-md-4">
                    <label className="form-label fw-semibold small mb-1">ACTIVO:</label>
                    <div>
                      <span className="badge bg-success px-3 py-2">
                        <i className="bi bi-check-circle me-1" />ACTIVO
                      </span>
                      <small className="d-block text-muted mt-1">El nuevo contrato se crea activo.</small>
                    </div>
                  </div>
                </div>
              ) : (
                /* Creación manual o edición: campos editables */
                <div className="row g-2">
                  <div className="col-md-4">
                    <label htmlFor="modal-asignacion-tienda-libre" className="form-label fw-semibold small mb-1">TIENDA LIBRE:</label>
                    <select id="modal-asignacion-tienda-libre" name="tiendaLibre" className="form-select form-select-sm"
                      value={form.tiendaLibre} onChange={onChange}>
                      <option value="">Seleccionar...</option>
                      <option value="S">S — Libre</option>
                      <option value="N">N — Ocupada</option>
                    </select>
                    <small className="text-danger fw-semibold d-block mt-1">
                      "S" cuando la tienda no tiene inquilino activo.
                    </small>
                  </div>
                  <div className="col-md-4">
                    <label htmlFor="modal-asignacion-activo" className="form-label fw-semibold small mb-1">ACTIVO:</label>
                    <select id="modal-asignacion-activo" name="activo" className="form-select form-select-sm"
                      value={form.activo} onChange={onChange}>
                      <option value="">Activo (dejar vacío)</option>
                      <option value="N">N — Inactivo</option>
                    </select>
                    <small className="text-danger fw-semibold d-block mt-1">
                      "N" solo cuando la tienda esté inactiva.
                    </small>
                  </div>
                </div>
              )}
            </div>

          </div>

          {/* Footer */}
          <div className="modal-footer py-2 bg-light">
            <button className="btn btn-outline-secondary btn-sm px-4" onClick={onHide} disabled={saving}>
              Cancelar
            </button>
            <button className="btn btn-primary btn-sm px-5 fw-semibold" onClick={onSave}
              disabled={saving || (siguiente && !confirmaSiguiente)}
              title={siguiente && !confirmaSiguiente ? 'Marque la confirmación del contrato nuevo' : undefined}>
              {saving
                ? <><ButtonSpinner />Guardando...</>
                : <><i className="bi bi-save me-1" />Grabar</>}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
