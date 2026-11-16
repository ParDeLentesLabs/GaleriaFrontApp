import React, { useContext, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useNavigate } from 'react-router-dom';
import Spinner, { ButtonSpinner } from '../../../components/Spinner';
import ModalConfirmar from '../../../components/ModalConfirmar';
import useAltoDeVentana from '../../../hooks/useAltoDeVentana';
import { AuthContext } from '../../../context/AuthContext';
import { tieneModulo } from '../../../utils/modulos';
import mantenimientoService from '../../../api/services/mantenimientoService';
import VisorImpresion from '../../../components/impresion/VisorImpresion';
import { avisosMantenimiento } from '../../../components/impresion/reportes/avisoMantenimiento';
import TablaGastoMantenimiento from './components/TablaGastoMantenimiento';
import PanelGastoMantenimiento from './components/PanelGastoMantenimiento';
import ModalGenerarGastoMantenimiento from './components/ModalGenerarGastoMantenimiento';
import {
  MESES_NOMBRE, VISTAS, nombrePeriodo, plural, soles, useGastosMantenimiento,
} from './hooks/useGastosMantenimiento';
import '../../../styles/pages/PantallaCompleta.css';
import '../../../styles/pages/GastosMantenimiento.css';

const VACIO = {
  todas:       'No hay tiendas activas en el padrón.',
  faltan:      'Todas las tiendas tienen la deuda del mes.',
  sinMonto:    'Todas las tiendas marcadas sin la deuda del mes tienen monto.',
  generadas:   'Ninguna tienda tiene todavía la deuda del mes.',
  desmarcadas: 'No hay tiendas desmarcadas.',
};

/**
 * Gastos de Mantenimiento, como el formulario FoxPro: la grilla del padrón a la izquierda, con el monto y
 * la marca de cada tienda, y a la derecha el concepto, el período, las fechas, el cálculo y los botones.
 * Se muestra sin la tarjeta de título del submódulo: el título, Ayuda y Salir van en la franja azul.
 */
export default function GastosMantenimientoView({ titulo, onAyuda, onBack }) {
  const gm = useGastosMantenimiento();
  const navigate = useNavigate();
  const [verGenerar, setVerGenerar] = useState(false);
  const [pedido, setPedido] = useState(null);
  const layoutRef = useRef(null);
  useAltoDeVentana(layoutRef, !gm.loading);

  // El recibo de una tienda con la deuda del mes: su aviso de mantenimiento, en el visor de impresión.
  const authCtx = useContext(AuthContext);
  const galeria = authCtx?.selectedGaleria?.nombreComercial || authCtx?.selectedGaleria?.razonSocial || 'Galería Exportadores';
  // El cuadro del mes es del módulo 35 (Recibos de Mantenimiento): quien no lo tiene ve el número, sin enlace.
  const puedeVerRecibo = tieneModulo(authCtx?.user, 35);
  const [visor, setVisor] = useState(null);
  const [reciboLeyendo, setReciboLeyendo] = useState(null);
  // El cuadro del mes (trae todas las tiendas): se lee una vez y sirve a los clics siguientes, mientras no cambie
  // la grilla (al generar la deuda se vuelve a leer) y por un minuto como mucho.
  const cuadroMes = useRef(null);
  useEffect(() => { cuadroMes.current = null; }, [gm.filas]);

  if (gm.loading) return <div className="p-4"><Spinner /></div>;

  const periodo = nombrePeriodo(gm.mes, gm.anno);
  const filtrando = Boolean(gm.filtro.trim());
  const salir = onBack ?? (() => navigate('/comprobantes'));
  const { resumen } = gm;

  const mensajeVacio = gm.filas.length === 0
    ? VACIO.todas
    : filtrando ? 'Ninguna tienda coincide con el filtro.' : VACIO[gm.vista];

  // Cambiar de período o de concepto descarta los montos y las marcas sin generar: se pregunta antes.
  const pedirPeriodo = (m, a) => {
    if (m === gm.mes && a === gm.anno) return;
    if (resumen.cambios > 0) setPedido({ mes: m, anno: a });
    else gm.cambiarPeriodo(m, a);
  };

  const pedirConcepto = (codigo) => {
    if (codigo === gm.cconcepto) return;
    if (resumen.cambios > 0) setPedido({ cconcepto: codigo });
    else gm.cambiarConcepto(codigo);
  };

  const confirmarPedido = () => {
    if (pedido.cconcepto) gm.cambiarConcepto(pedido.cconcepto);
    else gm.cambiarPeriodo(pedido.mes, pedido.anno);
    setPedido(null);
  };

  const verRecibo = async (fila) => {
    setReciboLeyendo(fila.puesto);
    try {
      const clave = `${gm.anno}-${gm.mes}`;
      const guardado = cuadroMes.current;
      if (!guardado || guardado.clave !== clave || Date.now() - guardado.leidoEn > 60000) {
        cuadroMes.current = { clave, leidoEn: Date.now(), cuadro: await mantenimientoService.getRecibosMantenimiento(gm.mes, gm.anno) };
      }
      const { cuadro } = cuadroMes.current;
      const delMes = (cuadro?.filas ?? []).find(r => String(r.tienda ?? '').trim().toLowerCase() === fila.puesto.toLowerCase());
      if (!delMes) {
        gm.avisar('warning', `La tienda ${fila.puesto} no figura en el cuadro de ${periodo}. Pruebe con Actualizar.`);
        return;
      }
      setVisor({
        documento: avisosMantenimiento(cuadro, [delMes], { galeria }),
        subtitulo: `Recibo ${fila.reciboMes} · ${gm.concepto} (${gm.cconcepto}) · tienda ${fila.puesto}`,
      });
    } catch (e) {
      gm.avisar('danger', e?.response?.data?.message ?? e?.message ?? 'No se pudo leer el recibo de la tienda.');
    } finally {
      setReciboLeyendo(null);
    }
  };

  let destino = '';
  if (pedido?.cconcepto) {
    const nombre = gm.conceptos.find(c => c.cconcepto === pedido.cconcepto)?.concepto ?? '';
    destino = `al concepto ${nombre} (${pedido.cconcepto})`;
  } else if (pedido) {
    destino = `a ${nombrePeriodo(pedido.mes, pedido.anno)}`;
  }

  return (
    <div className="container-fluid px-0">
      {/* Abajo y al centro, sobre la grilla: no tapa el panel. Va en <body> para que ningún contenedor de la
          página lo recorte ni lo tape. */}
      {gm.toast && createPortal(
        <div className={`alert alert-${gm.toast.type} alert-dismissible shadow pantalla-toast`} role="status">
          {gm.toast.msg}
          <button type="button" className="btn-close" onClick={() => gm.setToast(null)} aria-label="Cerrar" />
        </div>,
        document.body,
      )}

      <div className="pantalla-banner mb-2">
        <span className="pantalla-banner-titulo">
          <i className="bi bi-tools text-warning me-2" />
          {titulo || 'Gastos de Mantenimiento'}
        </span>
        <span className="pantalla-banner-aviso">
          PARA MARCAR O DESMARCAR PRESIONE LA BARRA ESPACIADORA EN LA COLUMNA MARCA
        </span>
        <span className="pantalla-banner-periodo">
          {gm.concepto ? `${gm.concepto} (${gm.cconcepto})` : 'Deuda'} de {periodo}
        </span>
        <div className="d-flex gap-1">
          {onAyuda && (
            <button type="button" className="btn btn-sm btn-light py-0" onClick={onAyuda} title="Manual del módulo">
              <i className="bi bi-question-circle me-1" />Ayuda
            </button>
          )}
          <button type="button" className="btn btn-sm btn-outline-light py-0" onClick={salir}>
            <i className="bi bi-box-arrow-left me-1" />Salir
          </button>
        </div>
      </div>

      <div className="pantalla-layout" ref={layoutRef}>
        <div className="pantalla-principal">
          <div className="d-flex flex-wrap align-items-center gap-2">
            <div className="input-group input-group-sm" style={{ maxWidth: 260 }}>
              <span className="input-group-text bg-white"><i className="bi bi-search text-secondary" /></span>
              <input type="text" className="form-control" placeholder="Tienda, nombre o piso…"
                     aria-label="Filtrar por tienda, nombre o piso"
                     value={gm.filtro} onChange={e => gm.setFiltro(e.target.value)} />
              {gm.filtro && (
                <button className="btn btn-outline-secondary" type="button" onClick={() => gm.setFiltro('')}
                        aria-label="Quitar el filtro"><i className="bi bi-x" /></button>
              )}
            </div>

            <div className="btn-group btn-group-sm flex-wrap" role="group" aria-label="Qué tiendas ver">
              {VISTAS.map(v => {
                const activa = gm.vista === v.valor;
                return (
                  <button key={v.valor} type="button" aria-pressed={activa}
                          className={`btn ${activa ? 'btn-secondary' : 'btn-outline-secondary'}`}
                          onClick={() => gm.setVista(v.valor)}>
                    {v.texto}
                    <span className={`badge rounded-pill ms-1 ${activa ? 'text-bg-light' : 'text-bg-secondary'}`}>
                      {gm.conteos[v.valor]}
                    </span>
                  </button>
                );
              })}
            </div>

            <button type="button" className="btn btn-sm btn-outline-secondary ms-auto d-flex align-items-center gap-1"
                    onClick={gm.refrescar} disabled={gm.loadingGrilla || Boolean(gm.procesando)}
                    title="Vuelve a leer el padrón y la deuda del mes sin perder lo marcado ni lo escrito">
              {gm.loadingGrilla ? <ButtonSpinner /> : <i className="bi bi-arrow-clockwise" />}Actualizar
            </button>
          </div>

          <TablaGastoMantenimiento
            filas={gm.filasVisibles}
            total={gm.filas.length}
            nombreMes={MESES_NOMBRE[gm.mes - 1]}
            loadingGrilla={gm.loadingGrilla}
            bloqueada={Boolean(gm.procesando)}
            mensajeVacio={mensajeVacio}
            onCambiarMonto={gm.cambiarMonto}
            onCambiarMarca={gm.cambiarMarca}
            onVerRecibo={puedeVerRecibo ? verRecibo : null}
            reciboLeyendo={reciboLeyendo}
          />

          <div className="small d-flex flex-wrap column-gap-3 row-gap-1 px-1" style={{ fontVariantNumeric: 'tabular-nums' }}>
            {resumen.pendientes > 0 ? (
              <span>
                Marcadas: <strong>{resumen.marcadas}</strong> de {plural(resumen.pendientes, 'tienda', 'tiendas')} sin la
                deuda del mes
              </span>
            ) : resumen.total > 0 && (
              <span className="text-success-emphasis">
                <i className="bi bi-check2-circle me-1" />Todas las tiendas tienen la deuda de {periodo}.
              </span>
            )}
            <span>
              A generar: <strong>{plural(resumen.aGenerar, 'tienda', 'tiendas')}</strong>,{' '}
              <strong>S/ {soles(resumen.importeAGenerar)}</strong>
            </span>
            <span className="text-muted ms-auto">
              Escriba el monto en la columna celeste o use «Calcular»; Enter pasa a la tienda siguiente.
            </span>
          </div>
        </div>

        <PanelGastoMantenimiento
          gm={gm}
          onGenerar={() => setVerGenerar(true)}
          onPedirPeriodo={pedirPeriodo}
          onPedirConcepto={pedirConcepto}
        />
      </div>

      {verGenerar && <ModalGenerarGastoMantenimiento gm={gm} onClose={() => setVerGenerar(false)} />}

      {visor && <VisorImpresion documento={visor.documento} subtitulo={visor.subtitulo} onCerrar={() => setVisor(null)} />}

      <ModalConfirmar
        show={Boolean(pedido)}
        titulo="Cambios sin generar"
        confirmLabel={pedido?.cconcepto ? 'Cambiar de concepto' : 'Cambiar de período'}
        maxWidth="460px"
        onConfirm={confirmarPedido}
        onCancel={() => setPedido(null)}
      >
        <p className="mb-0">
          En {periodo} hay {plural(resumen.cambios, 'tienda', 'tiendas')} con montos o marcas que todavía no se
          generaron. Si pasa {destino}, esos cambios se pierden.
        </p>
      </ModalConfirmar>
    </div>
  );
}
