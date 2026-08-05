import { useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import deudasService from '../../../../api/services/deudasService';
import { useToast } from '../../../../context/ToastContext';
import { logError } from '../../../../utils/errorLog';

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
  const [error, setError]               = useState('');

  const handleBuscar = useCallback(async () => {
    setError('');
    const desde = reciboDesde.trim();
    const hasta = reciboHasta.trim();

    if (!desde || !hasta) {
      setError('Debe ingresar ambos números de recibo.');
      return;
    }
    if (isNaN(Number(desde)) || isNaN(Number(hasta))) {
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
    try {
      const data = await deudasService.buscarCtaCteRango(desde, hasta);
      setFilas(data);
      if (data.length === 0) setError('No se encontraron registros en ese rango.');
    } catch (e) {
      const msg = e?.response?.data?.message ?? e?.message ?? 'Error al consultar los registros.';
      setError(msg);
      logError({ module: 'EliminarRecibos', message: msg, error: e });
    } finally {
      setBuscando(false);
    }
  }, [reciboDesde, reciboHasta]);

  const toggleFila = (id) => {
    setSeleccionados(prev => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };

  const toggleTodos = () => {
    if (seleccionados.size === filas.length) {
      setSeleccionados(new Set());
    } else {
      setSeleccionados(new Set(filas.map(f => f.id)));
    }
  };

  const handleEliminar = () => {
    if (seleccionados.size === 0) {
      setError('Seleccione al menos un registro para eliminar.');
      return;
    }
    setError('');
    setConfirmar(true);
  };

  const handleConfirmar = useCallback(async () => {
    setConfirmar(false);
    setEliminando(true);
    try {
      const ids = [...seleccionados];
      const result = await deudasService.eliminarCtaCte(ids);
      notify(`Se eliminaron ${result.eliminados} registro(s) correctamente.`, 'success');
      setFilas([]);
      setSeleccionados(new Set());
      setReciboDesde('');
      setReciboHasta('');
    } catch (e) {
      const msg = e?.response?.data?.message ?? e?.message ?? 'Error al eliminar los registros.';
      setError(msg);
      logError({ module: 'EliminarRecibos', message: msg, error: e });
    } finally {
      setEliminando(false);
    }
  }, [seleccionados]);

  const handleCancelarConfirmar = () => setConfirmar(false);

  const handleSalir = () => navigate('/mantenimiento');

  return {
    reciboDesde, setReciboDesde,
    reciboHasta, setReciboHasta,
    filas,
    seleccionados,
    buscando,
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
