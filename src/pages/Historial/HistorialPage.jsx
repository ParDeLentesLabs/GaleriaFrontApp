import { useState } from 'react';
import Breadcrumb from '../../components/Breadcrumb';
import ModalAyuda from '../../components/ModalAyuda';
import { SectionSpinner } from '../../components/Spinner';
import { AYUDA } from '../../data/ayudaContent';
import '../../styles/pages/Historial.css';
import BuscadorHistorial from './components/BuscadorHistorial';
import FichaHistorial from './components/FichaHistorial';
import { useHistorial } from './hooks/useHistorial';

const BREADCRUMB = [{ label: 'Historial', path: '/historial' }];

function HistorialPage() {
  const [showAyuda, setShowAyuda] = useState(false);
  const h = useHistorial();

  if (!h.selectedGaleria) {
    return (
      <div className="container-fluid p-4">
        <div className="alert alert-warning">Selecciona una galería primero.</div>
      </div>
    );
  }

  return (
    <div className="container-fluid p-4 historial-pagina">
      <Breadcrumb items={BREADCRUMB} />

      <div className="page-header mb-3">
        <div>
          <h4 className="mb-0"><i className="bi bi-clock-history me-2" />Historial</h4>
          <p className="text-muted small mb-0">Busque a una persona o una tienda y vea todo lo que pasó con ella.</p>
        </div>
        <button className="btn btn-outline-info btn-sm" onClick={() => setShowAyuda(true)} type="button" title="Manual del módulo">
          <i className="bi bi-question-circle me-1" />Ayuda
        </button>
      </div>

      <div className="row g-3 align-items-start">
        <div className="col-12 col-xl-4">
          <BuscadorHistorial
            texto={h.texto}
            setTexto={h.setTexto}
            limpiar={h.limpiarBusqueda}
            hayBusqueda={h.hayBusqueda}
            buscando={h.buscando}
            resultados={h.resultados}
            errorBusqueda={h.errorBusqueda}
            clavePersona={h.clavePersona}
            codigoTienda={h.codigoTienda}
            onAbrirPersona={h.abrirPersona}
            onAbrirTienda={h.abrirTienda}
          />
        </div>

        <div className="col-12 col-xl-8">
          {h.cargandoFicha && <SectionSpinner message="Armando el historial…" />}

          {!h.cargandoFicha && h.errorFicha && (
            <div className="alert alert-danger d-flex justify-content-between align-items-center" role="alert">
              <span><i className="bi bi-exclamation-circle me-2" />{h.errorFicha}</span>
              <button type="button" className="btn btn-outline-danger btn-sm" onClick={h.cerrarFicha}>Cerrar</button>
            </div>
          )}

          {!h.cargandoFicha && h.ficha && (
            <FichaHistorial
              key={`${h.tipoFicha}:${h.clavePersona ?? h.codigoTienda}`}
              tipo={h.tipoFicha}
              datos={h.ficha}
              onAbrirPersona={h.abrirPersona}
              onAbrirTienda={h.abrirTienda}
              onCerrar={h.cerrarFicha}
            />
          )}

          {!h.cargandoFicha && !h.ficha && !h.errorFicha && (
            <div className="card historial-vacio">
              <div className="card-body text-center text-muted py-5">
                <i className="bi bi-clock-history display-4 d-block mb-3" />
                <h5 className="mb-2">Elija una persona o una tienda</h5>
                <p className="small mb-0">
                  Su historial se abre aquí: contratos, cobros, cuotas, descuentos y memorándums.
                </p>
              </div>
            </div>
          )}
        </div>
      </div>

      <ModalAyuda show={showAyuda} onClose={() => setShowAyuda(false)} content={AYUDA['historial']} />
    </div>
  );
}

export default HistorialPage;
