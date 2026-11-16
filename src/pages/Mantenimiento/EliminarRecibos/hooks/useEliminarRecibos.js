import { useState, useCallback, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import deudasService from '../../../../api/services/deudasService';
import { useToast } from '../../../../context/ToastContext';
import { logError } from '../../../../utils/errorLog';

/**
 * Estado de cobranza de cada cargo (lo calcula el backend):
 * - PENDIENTE: tiene una deuda en Cobranza sin cobrar; se borra junto con el cargo.
 * - SIN_CUOTA: solo está en la cuenta corriente (Deudas Varias o cargos heredados).
 * - COBRADA, A_CUENTA, CON_DESCUENTO: no se pueden borrar.
 */
export const ESTADOS_COBRO = {
  PENDIENTE:     { texto: 'Por cobrar',          clase: 'text-bg-warning',   detalle: 'También se quita de Cobranza.' },
  SIN_CUOTA:     { texto: 'Solo cuenta corriente', clase: 'text-bg-light border', detalle: 'No tiene deuda en Cobranza.' },
  COBRADA:       { texto: 'Cobrado',              clase: 'text-bg-success',   detalle: 'Ya se cobró: anule el recibo de cobranza si hace falta.' },
  A_CUENTA:      { texto: 'Pago a cuenta',        clase: 'text-bg-info',      detalle: 'Tiene cobros parciales: anúlelos primero.' },
  CON_DESCUENTO: { texto: 'Con descuento',        clase: 'text-bg-primary',   detalle: 'Tiene un descuento aplicado: quítelo en Descuentos primero.' },
};

export const useEliminarRecibos = () => {
  const navigate = useNavigate();
  const { notify } = useToast();

  const [reciboDesde, setReciboDesde]   = useState('');
  const [reciboHasta, setReciboHasta]   = useState('');
  const [filas, setFilas]               = useState([]);
  const [seleccionados, setSeleccionados] = useState(new Set());
  const [buscando, setBuscando]         = useState(false);
  const [eliminando, setEliminando]     = useState(false);
  const [confirmar, setConfirmar]       = useState(false);
  const [buscado, setBuscado]           = useState(false);
  const [error, setError]               = useState('');

  const consultar = useCallback(async (desde, hasta) => {
    const data = await deudasService.buscarCtaCteRango(desde, hasta);
    setFilas(data);
    setSeleccionados(new Set());
    setBuscado(true);
    return data;
  }, []);

  const handleBuscar = useCallback(async () => {
    setError('');
    const desde = reciboDesde.trim();
    const hasta = reciboHasta.trim();

    if (!desde || !hasta) {
      setError('Debe ingresar ambos números de recibo.');
      return;
    }
    if (!/^\d+$/.test(desde) || !/^\d+$/.test(hasta)) {
      setError('Los números de recibo deben ser numéricos.');
      return;
    }
    if (Number(desde) > Number(hasta)) {
      setError('El recibo inicial no puede ser mayor que el recibo final.');
      return;
    }

    setBuscando(true);
    setFilas([]);
    setSeleccionados(new Set());
    setBuscado(false);
    try {
      await consultar(desde, hasta);
    } catch (e) {
      const msg = e?.response?.data?.message ?? e?.message ?? 'Error al consultar los registros.';
      setError(msg);
      logError({ module: 'EliminarRecibos', message: msg, error: e });
    } finally {
      setBuscando(false);
    }
  }, [reciboDesde, reciboHasta, consultar]);

  const eliminables = useMemo(() => filas.filter(f => f.eliminable), [filas]);

  const toggleFila = (fila) => {
    if (!fila.eliminable) return;
    setSeleccionados(prev => {
      const next = new Set(prev);
      next.has(fila.id) ? next.delete(fila.id) : next.add(fila.id);
      return next;
    });
  };

  const toggleTodos = () => {
    if (eliminables.length > 0 && seleccionados.size === eliminables.length) {
      setSeleccionados(new Set());
    } else {
      setSeleccionados(new Set(eliminables.map(f => f.id)));
    }
  };

  /** Lo que se va a deshacer, para que la confirmación lo diga con cifras. */
  const resumen = useMemo(() => {
    const elegidas = filas.filter(f => seleccionados.has(f.id));
    const conCuota = elegidas.filter(f => f.cuotaId != null);
    return {
      recibos: elegidas.length,
      tiendas: new Set(elegidas.map(f => f.puesto?.trim())).size,
      total: elegidas.reduce((s, f) => s + Number(f.montoD ?? 0), 0),
      cuotas: conCuota.length,
      totalCuotas: conCuota.reduce((s, f) => s + Number(f.montoCuota ?? 0), 0),
      soloCtaCte: elegidas.length - conCuota.length,
    };
  }, [filas, seleccionados]);

  const handleEliminar = () => {
    if (seleccionados.size === 0) {
      setError('Seleccione al menos un recibo para eliminar.');
      return;
    }
    setError('');
    setConfirmar(true);
  };

  const handleConfirmar = useCallback(async () => {
    setConfirmar(false);
    setEliminando(true);
    setError('');
    try {
      const ids = [...seleccionados];
      const result = await deudasService.eliminarCtaCte(ids);
      notify(result.message ?? `Se eliminaron ${result.eliminados} recibo(s).`, 'success', 6000);
      // Se vuelve a consultar el mismo rango: quedan a la vista los que no se borraron.
      await consultar(reciboDesde.trim(), reciboHasta.trim());
    } catch (e) {
      const msg = e?.response?.data?.message ?? e?.message ?? 'Error al eliminar los registros.';
      setError(msg);
      logError({ module: 'EliminarRecibos', message: msg, error: e });
      // Si otro usuario cobró algo entretanto, la tabla debe mostrarlo.
      if (e?.response?.status === 409) {
        try { await consultar(reciboDesde.trim(), reciboHasta.trim()); } catch { /* el error ya se mostró */ }
      }
    } finally {
      setEliminando(false);
    }
  }, [seleccionados, notify, consultar, reciboDesde, reciboHasta]);

  const handleCancelarConfirmar = () => setConfirmar(false);

  const handleSalir = () => navigate('/mantenimiento');

  return {
    reciboDesde, setReciboDesde,
    reciboHasta, setReciboHasta,
    filas,
    eliminables,
    seleccionados,
    resumen,
    buscando,
    buscado,
    eliminando,
    confirmar,
    error,
    handleBuscar,
    toggleFila,
    toggleTodos,
    handleEliminar,
    handleConfirmar,
    handleCancelarConfirmar,
    handleSalir,
  };
};
