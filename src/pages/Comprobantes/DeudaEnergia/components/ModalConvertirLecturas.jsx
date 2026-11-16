import React, { useEffect, useState } from 'react';
import { ButtonSpinner } from '../../../../components/Spinner';
import { factorTexto, plural } from '../hooks/useEnergia';

/**
 * Confirmación de los pasos 2 y 3, como el «¿Está seguro de realizar la operación?» de FoxPro, pero
 * diciendo a cuántas tiendas afecta y qué se pierde si se hace a destiempo.
 */
export default function ModalConvertirLecturas({ paso, resumen, periodo, factor, redondear, onConfirmar, onClose }) {
  const [enCurso, setEnCurso] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const alPulsar = (e) => { if (e.key === 'Escape' && !enCurso) onClose(); };
    document.addEventListener('keydown', alPulsar);
    return () => document.removeEventListener('keydown', alPulsar);
  }, [onClose, enCurso]);

  const confirmar = async () => {
    setEnCurso(true);
    setError('');
    try {
      await onConfirmar();
      onClose();
    } catch (err) {
      setError(err?.response?.data?.message ?? err?.message ?? 'No se pudo convertir las lecturas.');
      setEnCurso(false);
    }
  };

  const esPaso2 = paso === 2;
  const sinManual = resumen.total - resumen.conManual;

  return (
    <div className="modal show d-block" tabIndex="-1" role="dialog" aria-modal="true" aria-labelledby="tituloConvertir"
         style={{ backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 1060 }}>
      <div className="modal-dialog modal-dialog-centered" style={{ maxWidth: 540 }}>
        <div className="modal-content">
          <div className="modal-header">
            <h5 className="modal-title" id="tituloConvertir">
              {paso}.- {esPaso2 ? 'Convertir Lectura Actual en Lectura Anterior' : 'Convertir Lectura Manual en Lectura Actual'}
            </h5>
            <button type="button" className="btn-close" onClick={onClose} disabled={enCurso} aria-label="Cerrar" />
          </div>

          <div className="modal-body small">
            {esPaso2 ? (
              <>
                <p>
                  En <strong>{plural(resumen.paso2, 'tienda', 'tiendas')}</strong> la L. Actual pasa a L. Anterior y la
                  L. Actual queda en cero, lista para recibir la lectura manual. Las tiendas que ya están en cero no se
                  tocan: así, repetir el paso no borra la L. Anterior.
                </p>
                {resumen.consumoSinDeuda > 0 && (
                  <div className="alert alert-warning py-2 mb-2 d-flex gap-2">
                    <i className="bi bi-exclamation-triangle-fill mt-1" />
                    <div>
                      <strong>{plural(resumen.consumoSinDeuda, 'tienda tiene', 'tiendas tienen')} consumo sin deuda generada
                      en {periodo}.</strong> Si convierte ahora, ese consumo ya no se podrá generar. Genere antes la deuda
                      del mes que corresponde a esas lecturas.
                    </div>
                  </div>
                )}
              </>
            ) : (
              <>
                <p>
                  <strong>{plural(resumen.paso3, 'lectura manual pasa', 'lecturas manuales pasan')}</strong> a L. Actual y
                  {resumen.paso3 === 1 ? ' queda' : ' quedan'} en el historial de {periodo}. El consumo se calcula con S/ {factorTexto(factor)} por kW
                  {redondear ? ', hacia arriba a soles enteros' : ', con céntimos'}.
                </p>
                {resumen.paso3Bloqueadas > 0 && (
                  <div className="alert alert-info py-2 mb-2">
                    <i className="bi bi-info-circle me-1" />
                    {plural(resumen.paso3Bloqueadas, 'tienda con lectura manual todavía tiene', 'tiendas con lectura manual todavía tienen')}{' '}
                    L. Actual y no se tocan: primero el paso 2.
                  </div>
                )}
                {sinManual > 0 && (
                  <p className="text-muted mb-0">
                    {plural(sinManual, 'tienda no tiene', 'tiendas no tienen')} lectura manual: se quedan como están.
                  </p>
                )}
              </>
            )}
            {error && <div className="alert alert-danger py-2 mt-3 mb-0">{error}</div>}
          </div>

          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose} disabled={enCurso}>Cancelar</button>
            <button type="button" className="btn btn-primary" onClick={confirmar} disabled={enCurso} autoFocus>
              {enCurso ? <ButtonSpinner /> : <i className="bi bi-arrow-left-right me-1" />}Convertir
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
