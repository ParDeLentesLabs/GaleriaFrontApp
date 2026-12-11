import { useState } from 'react';
import cobranzasService from '../../api/services/cobranzasService';
import ModalReciboCobranza from '../../pages/Comprobantes/Cobranzas/components/Modals/ModalReciboCobranza';
import { formatNumber, simboloMoneda } from '../../utils/formatters';

const fecha = (iso) => {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(iso ?? ''));
  return m ? `${m[3]}/${m[2]}/${m[1]}` : '—';
};

/** Datos de la API → el objeto que imprime ModalReciboCobranza, marcado como reimpresión. */
const aRecibo = (r) => ({
  numero: r.numero,
  fecha: r.fecha,
  tienda: r.tienda,
  inquilino: r.inquilino,
  piso: r.piso,
  grupo: r.grupo,
  monto: r.monto,
  moneda: r.moneda,
  obs: r.obs,
  fInicio: r.fInicio,
  fFinal: r.fFinal,
  reg: r.reg,
  nMeses: r.nMeses,
  pagoMensual: r.pagoMensual,
  ruc: r.ruc,
  dni: r.dni,
  repLegal: r.repLegal,
  lecturaHasta: r.lecturaHasta,
  periodo: r.periodo,
  movimientoId: r.movimientoId,
  fechaPago: r.fechaPago,
  anulado: r.anulado,
  fechaAnulacion: r.fechaAnulacion,
  nota: r.nota,
  cancelado: r.cancelado,
  saldoQueda: r.saldoQueda,
  detalle: r.detalle,
  usuarioEmisor: r.usuario,
  reimpresion: true,
});

/**
 * Reimprimir un recibo de cobranza (FoxPro: «Reimprimir» en Cobranzas). Busca el recibo con todo
 * lo que imprimió el original y lo abre en el mismo formato. Si solo se escribe el número y existe
 * en más de una serie (alquiler y mantenimiento), deja elegir.
 * @returns {{ reimprimir: (numero:string)=>Promise<boolean>, buscando:boolean, error:string, setError:Function, modales:JSX.Element }}
 */
export function useReimpresionRecibo() {
  const [recibo, setRecibo] = useState(null);
  const [opciones, setOpciones] = useState([]);
  const [buscando, setBuscando] = useState(false);
  const [error, setError] = useState('');

  const reimprimir = async (numero) => {
    const n = String(numero ?? '').trim();
    if (!n) {
      setError('Escriba el número de recibo a reimprimir.');
      return false;
    }
    setBuscando(true);
    setError('');
    try {
      const lista = await cobranzasService.getReciboImpresion(n);
      const recibos = Array.isArray(lista) ? lista : [];
      if (recibos.length === 1) setRecibo(aRecibo(recibos[0]));
      else setOpciones(recibos);
      return recibos.length > 0;
    } catch (e) {
      setError(e?.response?.status === 404
        ? `No se encontró el recibo ${n}.`
        : (e?.response?.data?.message || 'No se pudo buscar el recibo.'));
      return false;
    } finally {
      setBuscando(false);
    }
  };

  const modales = (
    <>
      {opciones.length > 0 && (
        <div className="modal fade show d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 1065 }}>
          <div className="modal-dialog modal-dialog-centered modal-lg">
            <div className="modal-content border-0 shadow">
              <div className="modal-header py-2">
                <h6 className="modal-title"><i className="bi bi-receipt me-2" />¿Qué recibo quiere reimprimir?</h6>
                <button type="button" className="btn-close" onClick={() => setOpciones([])} aria-label="Cerrar" />
              </div>
              <div className="modal-body p-0">
                <table className="table table-sm table-hover mb-0 align-middle" style={{ fontSize: '0.85rem' }}>
                  <thead className="table-light">
                    <tr><th>Recibo</th><th>Fecha</th><th>Tienda</th><th>Inquilino</th><th>Grupo</th><th className="text-end">Monto</th><th /></tr>
                  </thead>
                  <tbody>
                    {opciones.map((r) => (
                      <tr key={r.movimientoId} style={{ cursor: 'pointer' }}
                          onClick={() => { setOpciones([]); setRecibo(aRecibo(r)); }}>
                        <td className="fw-semibold">{r.numero}</td>
                        <td>{fecha(r.fecha)}</td>
                        <td>{r.tienda}</td>
                        <td>{r.inquilino}</td>
                        <td>{r.grupo}</td>
                        <td className="text-end">{simboloMoneda(r.moneda)} {formatNumber(r.monto)}</td>
                        <td>{r.anulado && <span className="badge bg-danger">Anulado</span>}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      )}
      <ModalReciboCobranza show={!!recibo} recibo={recibo} onClose={() => setRecibo(null)} />
    </>
  );

  return { reimprimir, buscando, error, setError, modales };
}
