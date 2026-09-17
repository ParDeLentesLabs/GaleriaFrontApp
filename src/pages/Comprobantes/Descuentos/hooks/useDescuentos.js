import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import descuentoService from '../../../../api/services/descuentoService';
import { formatNumber } from '../../../../utils/formatters';

export const MESES = [
  'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
  'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre',
];

export const soles = (n) => formatNumber(n, 2);

/** 'yyyy-MM-dd' → 'dd/MM/yyyy' sin pasar por Date (evita el corrimiento de zona horaria). */
export const fechaCorta = (iso) => (iso ? iso.slice(0, 10).split('-').reverse().join('/') : '—');

/** Fecha y hora que el servidor envía en UTC («…Z»), en la hora local del navegador. */
export const fechaLocal = (iso, conHora = false) => {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '—';
  return conHora
    ? d.toLocaleString('es-PE', { dateStyle: 'short', timeStyle: 'short' })
    : d.toLocaleDateString('es-PE', { day: '2-digit', month: '2-digit', year: 'numeric' });
};

export const periodoCorto = (mes, anno) => (mes && anno ? `${String(mes).padStart(2, '0')}/${anno}` : '—');

/**
 * Estados que calcula el backend:
 * - POR_APLICAR: hay una cuota de mantenimiento pendiente que puede recibir el descuento.
 * - APLICADO: la cuota ya está rebajada.
 * - SIN_MANTENIMIENTO: no se generó el mantenimiento del mes de inicio.
 * - SIN_DEUDA_PENDIENTE: el mes ya se cobró y no hay una cuota posterior pendiente.
 */
export const ESTADOS = {
  POR_APLICAR:         { texto: 'Por aplicar',        clase: 'text-bg-warning' },
  APLICADO:            { texto: 'Aplicado',           clase: 'text-bg-success' },
  SIN_MANTENIMIENTO:   { texto: 'Sin mantenimiento',  clase: 'text-bg-secondary' },
  SIN_DEUDA_PENDIENTE: { texto: 'Mes ya cobrado',     clase: 'text-bg-light border' },
};

const aCentimos = (v) => Math.round(Number(v) * 100);

/** Valida el importe que el usuario escribió para una fila. Devuelve el mensaje o ''. */
export function errorDescuento(fila, valor) {
  const texto = String(valor ?? '').trim().replace(',', '.');
  if (texto === '') return 'Escriba el descuento.';
  if (!/^\d+(\.\d{1,2})?$/.test(texto)) return 'Use un importe con hasta dos decimales.';
  const centimos = aCentimos(texto);
  if (centimos <= 0) return 'Debe ser mayor que cero.';
  if (centimos > aCentimos(fila.maximoDescuento)) return `Máximo S/ ${soles(fila.maximoDescuento)}.`;
  return '';
}

export default function useDescuentos() {
  const hoy = new Date();
  const [mes, setMes] = useState(hoy.getMonth() + 1);
  const [anno, setAnno] = useState(hoy.getFullYear());
  const [filas, setFilas] = useState([]);
  const [cargando, setCargando] = useState(false);
  const [calculado, setCalculado] = useState(false);
  const [error, setError] = useState('');
  const [importes, setImportes] = useState({});      // reg → texto escrito
  const [marcados, setMarcados] = useState(new Set()); // regs a aplicar
  const [filtro, setFiltro] = useState('todos');
  const pedido = useRef(0);

  const cargar = useCallback(async (m, a, { conservar = false } = {}) => {
    const id = ++pedido.current;
    setCargando(true);
    setError('');
    try {
      const data = await descuentoService.calcular(m, a);
      if (id !== pedido.current) return;
      setFilas(data);
      setCalculado(true);
      setImportes(prev => {
        const siguiente = {};
        data.forEach(f => {
          if (f.estado !== 'POR_APLICAR') return;
          siguiente[f.reg] = conservar && prev[f.reg] != null ? prev[f.reg] : Number(f.sugerido).toFixed(2);
        });
        return siguiente;
      });
      // Las renovaciones no se marcan solas: la tienda no estuvo libre.
      setMarcados(prev => new Set(
        data.filter(f => f.estado === 'POR_APLICAR' && (conservar ? prev.has(f.reg) : !f.esRenovacion))
            .map(f => f.reg),
      ));
    } catch (e) {
      if (id !== pedido.current) return;
      setFilas([]);
      setCalculado(false);
      setError(e?.response?.data?.message ?? 'No se pudieron calcular los descuentos.');
    } finally {
      if (id === pedido.current) setCargando(false);
    }
  }, []);

  useEffect(() => {
    if (anno >= 2000 && anno <= 2100) cargar(mes, anno);
  }, [mes, anno, cargar]);

  const refrescar = useCallback(() => cargar(mes, anno, { conservar: true }), [cargar, mes, anno]);

  const cambiarImporte = (reg, valor) => setImportes(prev => ({ ...prev, [reg]: valor }));

  const restaurarSugerido = (fila) =>
    setImportes(prev => ({ ...prev, [fila.reg]: Number(fila.sugerido).toFixed(2) }));

  const toggle = (fila) => {
    if (fila.estado !== 'POR_APLICAR') return;
    setMarcados(prev => {
      const next = new Set(prev);
      next.has(fila.reg) ? next.delete(fila.reg) : next.add(fila.reg);
      return next;
    });
  };

  const aplicables = useMemo(() => filas.filter(f => f.estado === 'POR_APLICAR'), [filas]);

  const toggleTodos = () => {
    setMarcados(prev => (prev.size === aplicables.length && aplicables.length > 0
      ? new Set()
      : new Set(aplicables.map(f => f.reg))));
  };

  const errores = useMemo(() => {
    const r = {};
    aplicables.forEach(f => {
      const msg = errorDescuento(f, importes[f.reg]);
      if (msg) r[f.reg] = msg;
    });
    return r;
  }, [aplicables, importes]);

  const seleccion = useMemo(() => aplicables
    .filter(f => marcados.has(f.reg))
    .map(f => ({ fila: f, descuento: Number(String(importes[f.reg] ?? '').replace(',', '.')) })),
  [aplicables, marcados, importes]);

  const seleccionValida = seleccion.length > 0 && seleccion.every(s => !errores[s.fila.reg]);

  const resumen = useMemo(() => {
    const aplicados = filas.filter(f => f.estado === 'APLICADO');
    return {
      contratos: filas.length,
      porAplicar: aplicables.length,
      aplicados: aplicados.length,
      sinMantenimiento: filas.filter(f => f.estado === 'SIN_MANTENIMIENTO').length,
      mesCobrado: filas.filter(f => f.estado === 'SIN_DEUDA_PENDIENTE').length,
      renovaciones: filas.filter(f => f.esRenovacion).length,
      totalAplicado: aplicados.reduce((s, f) => s + Number(f.descuentoAplicado ?? 0), 0),
      totalSeleccion: seleccion.reduce((s, x) => s + (Number.isFinite(x.descuento) ? x.descuento : 0), 0),
    };
  }, [filas, aplicables, seleccion]);

  const visibles = useMemo(() => {
    switch (filtro) {
      case 'porAplicar': return filas.filter(f => f.estado === 'POR_APLICAR');
      case 'aplicados':  return filas.filter(f => f.estado === 'APLICADO');
      case 'otros':      return filas.filter(f => f.estado !== 'POR_APLICAR' && f.estado !== 'APLICADO');
      default:           return filas;
    }
  }, [filas, filtro]);

  const aplicar = useCallback(async () => {
    const payload = seleccion.map(s => ({ reg: s.fila.reg, descuento: s.descuento }));
    const r = await descuentoService.aplicar(mes, anno, payload);
    await cargar(mes, anno);
    return r;
  }, [seleccion, mes, anno, cargar]);

  const quitar = useCallback(async (fila) => {
    const r = await descuentoService.quitar(fila.descuentoId);
    await cargar(mes, anno, { conservar: true });
    return r;
  }, [mes, anno, cargar]);

  return {
    mes, setMes, anno, setAnno,
    filas, visibles, aplicables, cargando, calculado, error,
    importes, cambiarImporte, restaurarSugerido,
    marcados, toggle, toggleTodos,
    errores, seleccion, seleccionValida, resumen,
    filtro, setFiltro,
    refrescar, aplicar, quitar,
  };
}
