import { useCallback, useContext, useMemo, useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../../../../context/AuthContext';
import energiaService from '../../../../api/services/energiaService';
import { useToast } from '../../../../context/ToastContext';
import { logError } from '../../../../utils/errorLog';
import { exportXlsx } from '../../../../utils/exportXlsx';
import { toLocalISODate } from '../../../../utils/formatters';
import { lecturaLuz } from '../../../../components/impresion/reportes/lecturaLuz';

/** La última lectura del medidor: la L. Actual o, si ya pasó a L. Anterior (paso 2), esa. */
const ultimaLectura = (f) => (Number(f.lecturaActual) > 0 ? Number(f.lecturaActual) : Number(f.lecturaAnterior) || 0);

/**
 * Hoja de lectura de luz: se imprime para salir a leer los medidores y lo leído se anota como lectura
 * manual de cada tienda (paso 1). Aquí no se mueven lecturas: la L. Actual pasa a L. Anterior y la
 * manual a L. Actual solo en Cálculo de Consumo de Energía Eléctrica (pasos 2 y 3). Antes esta
 * pantalla hacía las dos cosas al guardar y, usada junto con aquella, corría las lecturas dos veces.
 */
export const useLecturaLuz = () => {
  const navigate = useNavigate();
  const authContext = useContext(AuthContext);
  const user = authContext?.user;
  const selectedGaleria = authContext?.selectedGaleria || JSON.parse(localStorage.getItem('selectedGaleria') || 'null');
  const { notify } = useToast();

  const now = useMemo(() => new Date(), []);
  const fecha = now.toLocaleDateString('es-PE');
  const hora = now.toLocaleTimeString('es-PE', { hour12: false });

  const [data,     setData]     = useState([]);
  const [loading,  setLoading]  = useState(true);
  const [error,    setError]    = useState(null);
  const [lecturas, setLecturas] = useState({});
  const [saving,   setSaving]   = useState(false);
  const [visor,    setVisor]    = useState(null);

  const cargarDatos = useCallback(async () => {
    const calculo = await energiaService.getCalculo(now.getMonth() + 1, now.getFullYear());
    const filas = calculo?.filas ?? [];
    setData(filas);
    setLecturas(Object.fromEntries(filas.map(f => [f.padronId, f.lecturaManual != null ? String(f.lecturaManual) : ''])));
    return filas;
  }, [now]);

  useEffect(() => {
    cargarDatos()
      .catch(e => {
        const msg = e?.response?.data?.message ?? e?.message ?? 'No se pudieron leer las lecturas de luz.';
        setError(msg);
        notify(msg, 'danger');
        logError({ module: 'LecturaLuz', message: msg, error: e });
      })
      .finally(() => setLoading(false));
  }, [cargarDatos, notify]);

  const handleLecturaChange = (padronId, value) => {
    setLecturas(prev => ({ ...prev, [padronId]: value }));
  };

  const rows = data.map(f => {
    const anterior = ultimaLectura(f);
    const texto = lecturas[f.padronId] ?? '';
    const nueva = texto === '' ? null : Number(texto);
    const guardada = f.lecturaManual != null ? Number(f.lecturaManual) : null;
    return {
      ...f,
      anterior,
      texto,
      consumoPreview: nueva != null && nueva >= anterior ? nueva - anterior : 0,
      advertencia: nueva != null && nueva > 0 && nueva < anterior,
      cambiada: nueva !== guardada && !(nueva === 0 && guardada == null),
    };
  });

  const pendientes = rows.filter(r => r.cambiada).length;

  const handleGuardar = async () => {
    const lineas = rows
      .filter(r => r.cambiada)
      .map(r => ({ padronId: r.padronId, valor: r.texto === '' ? null : Number(r.texto) }));
    if (lineas.length === 0) {
      notify('No hay lecturas nuevas que guardar.', 'warning');
      return;
    }
    setSaving(true);
    try {
      const r = await energiaService.guardarLecturasManuales(lineas);
      await cargarDatos();
      notify(`${r?.guardadas ?? lineas.length} lectura(s) guardada(s) como lectura manual. Para pasarlas a L. Actual `
        + 'use Cálculo de Consumo de Energía Eléctrica (pasos 2 y 3).', 'success');
    } catch (e) {
      const msg = e?.response?.data?.message ?? e?.message ?? 'Error al guardar las lecturas.';
      notify(msg, 'danger');
      logError({ module: 'LecturaLuz', message: msg, error: e });
    } finally {
      setSaving(false);
    }
  };

  const nombreGaleria = selectedGaleria?.nombreComercial || selectedGaleria?.nombre || selectedGaleria?.name
    || selectedGaleria?.razonSocial || '';
  const nombreUsuario = user?.nombre || user?.name || user?.username || user?.email || 'Operador';

  // La hoja sale del visor (vista previa, imprimir y PDF), no de window.print(): imprimir la pantalla llevaba el menú y el
  // encabezado de la aplicación y cortaba la tabla.
  const handleImprimir = () => setVisor(lecturaLuz(rows, { galeria: nombreGaleria, usuario: nombreUsuario }));
  const handleCerrarVisor = () => setVisor(null);

  const handleExcel = () => {
    const ahora = new Date();
    exportXlsx([
      { label: 'Puesto', value: (r) => r.puesto },
      { label: 'Nombre y Apellido', value: (r) => r.socio },
      { label: 'Lectura Anterior', value: (r) => r.anterior },
      // Sin lectura anotada las dos quedan en blanco, como en la hoja impresa.
      { label: 'Lectura Actual', value: (r) => (String(r.texto ?? '').trim() === '' ? '' : Number(r.texto)) },
      { label: 'Consumo (kW)', value: (r) => (String(r.texto ?? '').trim() === '' ? '' : r.consumoPreview) },
    ], rows, `Lectura_de_Luz_${toLocalISODate(ahora)}.xlsx`, {
      title: `Lectura de Luz — ${nombreGaleria} — ${ahora.toLocaleDateString('es-PE')} ${ahora.toLocaleTimeString('es-PE', { hour12: false })}`,
      sheetName: 'Lectura de Luz',
      textColumns: [0],
    });
  };

  const handleSalir = () => navigate('/mantenimiento');

  return {
    user, selectedGaleria, fecha, hora,
    data, rows, loading, error, pendientes,
    lecturas, handleLecturaChange,
    saving, handleGuardar,
    visor, handleImprimir, handleCerrarVisor, handleExcel, handleSalir,
  };
};
