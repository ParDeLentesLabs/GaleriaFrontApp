import React, { useContext, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Spinner, { ButtonSpinner } from '../../../components/Spinner';
import { AuthContext } from '../../../context/AuthContext';
import TablaEnergia from './components/TablaEnergia';
import PanelEnergia from './components/PanelEnergia';
import ModalConvertirLecturas from './components/ModalConvertirLecturas';
import ModalGenerarEnergia from './components/ModalGenerarEnergia';
import { HojaLectura, LecturaMedidores } from './components/ReportesEnergia';
import { MESES_NOMBRE, VISTAS, lectura, nombrePeriodo, plural, soles, useEnergia } from './hooks/useEnergia';
import '../../../styles/pages/DeudaEnergia.css';

const VACIO = {
  todas:       'No hay tiendas activas en el padrón.',
  sinManual:   'Todas las tiendas tienen lectura manual.',
  avisos:      'Ninguna tienda tiene avisos en sus lecturas.',
  generadas:   'Ninguna tienda tiene todavía la deuda de energía de este mes.',
  desmarcadas: 'No hay tiendas desmarcadas.',
};

/**
 * Cálculo de Consumo de Energía Eléctrica, como la pantalla FoxPro: grilla de lecturas a la izquierda
 * y, a la derecha, factor, período, fechas, botones y los tres pasos para pasar de un mes al otro.
 */
export default function DeudaEnergiaView() {
  const en = useEnergia();
  const navigate = useNavigate();
  const auth = useContext(AuthContext);
  const [modal, setModal] = useState(null);

  if (en.loading) return <div className="p-4"><Spinner /></div>;

  const usuario = auth?.user?.nombre || auth?.user?.name || auth?.user?.username || auth?.user?.email || 'Operador';
  const galeria = auth?.selectedGaleria?.nombre || auth?.selectedGaleria?.name || 'Galería';
  const periodo = nombrePeriodo(en.mes, en.anno);
  const filtrando = Boolean(en.filtro.trim());
  const cerrar = () => setModal(null);
  const { resumen } = en;

  const mensajeVacio = en.filas.length === 0
    ? VACIO.todas
    : filtrando ? 'Ninguna tienda coincide con el filtro.' : VACIO[en.vista];

  return (
    <div className="container-fluid px-0">
      {en.toast && (
        <div className={`alert alert-${en.toast.type} alert-dismissible position-fixed top-0 end-0 m-3`}
             style={{ zIndex: 9999, maxWidth: 480 }} role="alert">
          {en.toast.msg}
          <button type="button" className="btn-close" onClick={() => en.setToast(null)} aria-label="Cerrar" />
        </div>
      )}

      <div className="energia-banner mb-2 d-flex flex-wrap align-items-center column-gap-3 row-gap-1">
        <span>
          <i className="bi bi-lightning-charge-fill text-warning me-2" />
          PARA MARCAR O DESMARCAR PRESIONE LA BARRA ESPACIADORA EN LA COLUMNA MARCA
        </span>
        <span className="ms-auto fw-normal small">Deuda de {periodo}</span>
      </div>

      <div className="energia-layout">
        <div className="d-grid gap-2" style={{ minWidth: 0 }}>
          <div className="d-flex flex-wrap align-items-center gap-2">
            <div className="input-group input-group-sm" style={{ maxWidth: 260 }}>
              <span className="input-group-text bg-white"><i className="bi bi-search text-secondary" /></span>
              <input type="text" className="form-control" placeholder="Tienda, socio o piso…"
                     aria-label="Filtrar por tienda, socio o piso"
                     value={en.filtro} onChange={e => en.setFiltro(e.target.value)} />
              {en.filtro && (
                <button className="btn btn-outline-secondary" type="button" onClick={() => en.setFiltro('')}
                        aria-label="Quitar el filtro"><i className="bi bi-x" /></button>
              )}
            </div>

            <div className="btn-group btn-group-sm flex-wrap" role="group" aria-label="Qué tiendas ver">
              {VISTAS.map(v => {
                const activa = en.vista === v.valor;
                return (
                  <button key={v.valor} type="button" aria-pressed={activa}
                          className={`btn ${activa ? 'btn-secondary' : 'btn-outline-secondary'}`}
                          onClick={() => en.setVista(v.valor)}>
                    {v.texto}
                    <span className={`badge rounded-pill ms-1 ${activa ? 'text-bg-light' : 'text-bg-secondary'}`}>
                      {en.conteos[v.valor]}
                    </span>
                  </button>
                );
              })}
            </div>

            <button type="button" className="btn btn-sm btn-outline-secondary ms-auto d-flex align-items-center gap-1"
                    onClick={en.refrescar} disabled={en.loadingGrilla || Boolean(en.procesando)}
                    title="Vuelve a leer las lecturas y la deuda del mes">
              {en.loadingGrilla ? <ButtonSpinner /> : <i className="bi bi-arrow-clockwise" />}Actualizar
            </button>
          </div>

          <TablaEnergia
            filas={en.filasVisibles}
            total={en.filas.length}
            nombreMes={MESES_NOMBRE[en.mes - 1]}
            loadingGrilla={en.loadingGrilla}
            bloqueada={Boolean(en.procesando)}
            guardandoCeldas={en.guardandoCeldas}
            mensajeVacio={mensajeVacio}
            onGuardarLectura={en.guardarLectura}
            onCambiarMarca={en.cambiarMarca}
          />

          <div className="small d-flex flex-wrap column-gap-3 row-gap-1 px-1" style={{ fontVariantNumeric: 'tabular-nums' }}>
            <span>Marcadas: <strong>{resumen.marcadas}</strong> de {resumen.total}</span>
            <span>A generar: <strong>{plural(resumen.aGenerar, 'tienda', 'tiendas')}</strong>,{' '}
              {lectura(resumen.kwAGenerar)} kW, <strong>S/ {soles(resumen.importeAGenerar)}</strong></span>
            {resumen.conAvisos > 0 && (
              <button type="button" className="btn btn-link btn-sm p-0 text-warning-emphasis"
                      onClick={() => en.setVista('avisos')}>
                <i className="bi bi-exclamation-triangle me-1" />{plural(resumen.conAvisos, 'tienda con avisos', 'tiendas con avisos')}
              </button>
            )}
            <span className="text-muted ms-auto">
              Las lecturas se guardan al salir de cada casilla. Consumo = diferencia × factor
              {en.redondear ? ', hacia arriba a soles enteros' : ''}.
            </span>
          </div>
        </div>

        <PanelEnergia
          en={en}
          onGenerar={() => setModal('generar')}
          onLecturaMedidores={() => setModal('medidores')}
          onImprimirLectura={() => setModal('hoja')}
          onPaso2={() => setModal('paso2')}
          onPaso3={() => setModal('paso3')}
          onSalir={() => navigate('/comprobantes')}
        />
      </div>

      {(modal === 'paso2' || modal === 'paso3') && (
        <ModalConvertirLecturas
          paso={modal === 'paso2' ? 2 : 3}
          resumen={resumen}
          periodo={periodo}
          factor={en.factor}
          redondear={en.redondear}
          onConfirmar={modal === 'paso2' ? en.convertirActualEnAnterior : en.convertirManualEnActual}
          onClose={cerrar}
        />
      )}

      {modal === 'generar' && <ModalGenerarEnergia en={en} onClose={cerrar} />}

      <HojaLectura show={modal === 'hoja'} onClose={cerrar} filas={en.filas} usuario={usuario} galeria={galeria} />
      <LecturaMedidores show={modal === 'medidores'} onClose={cerrar} filas={en.filas}
                        fechaEmision={en.fechaEmision} usuario={usuario} galeria={galeria} />
    </div>
  );
}
