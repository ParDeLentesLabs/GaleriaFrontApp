import React, { useContext, useMemo } from 'react';
import VisorImpresion from '../../../../components/impresion/VisorImpresion';
import { situacionActual } from '../../../../components/impresion/reportes/situacionActual';
import { AuthContext } from '../../../../context/AuthContext';

/** Impresión de la Situación Actual con las columnas y totales de FoxPro (situacion.frx). */
function ModalImpresionPadron({ show, onClose, rowsFiltradas, totals, descripcionFiltro }) {
  const authCtx = useContext(AuthContext);
  const usuario = authCtx?.user?.nombre || authCtx?.user?.username || '';
  const galeria = authCtx?.selectedGaleria?.nombreComercial || authCtx?.selectedGaleria?.razonSocial || 'Galeria Exportadores';

  const documento = useMemo(() => {
    if (!show) return null;
    return situacionActual(rowsFiltradas ?? [], totals ?? {}, { galeria, usuario, descripcion: descripcionFiltro });
  }, [show, rowsFiltradas, totals, galeria, usuario, descripcionFiltro]);

  return <VisorImpresion documento={documento} onCerrar={onClose} subtitulo={descripcionFiltro} />;
}

export default ModalImpresionPadron;
