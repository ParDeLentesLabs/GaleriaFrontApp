import { useContext, useMemo, useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../../../../context/AuthContext';
import gastosMantenimientoService from '../../../../api/services/gastosMantenimientoService';
import { useToast } from '../../../../context/ToastContext';
import { logError } from '../../../../utils/errorLog';

export const useLecturaLuz = () => {
  const navigate = useNavigate();
  const authContext = useContext(AuthContext);
  const user = authContext?.user;
  const selectedGaleria = authContext?.selectedGaleria || JSON.parse(localStorage.getItem('selectedGaleria') || 'null');
  const { notify } = useToast();

  const now = useMemo(() => new Date(), []);
  const fecha = now.toLocaleDateString('es-PE');
  const hora = now.toLocaleTimeString('es-PE', { hour12: false });

  const [data,    setData]    = useState([]);
  const [loading, setLoading] = useState(true);
  const [error,   setError]   = useState(null);
  const [factor,  setFactor]  = useState('1');
  const [lecturas, setLecturas] = useState({});
  const [saving,  setSaving]  = useState(false);

  const cargarDatos = async () => {
    const items = await gastosMantenimientoService.getPadronLuz();
    const mapped = items.map(r => ({
      puesto:          r.puesto,
      pisoNombre:      r.pisoNombre,
      nombreApellido:  r.nombre,
      lecturaAnterior: r.lecturaAnterior,
      lecturaActual:   r.lecturaActual,
      consumo:         r.consumo,
      luz:             r.luz,
      marcaLuz:        r.marcaLuz,
    }));
    setData(mapped);
    const init = {};
    mapped.forEach(r => { init[r.puesto] = String(r.lecturaActual ?? '0'); });
    setLecturas(init);
    return mapped;
  };

  useEffect(() => {
    cargarDatos()
      .catch(e => {
        const msg = e?.response?.data?.message ?? e?.message ?? 'No se pudo cargar el padrón de lecturas.';
        setError(msg);
        notify(msg, 'danger');
        logError({ module: 'LecturaLuz', message: msg, error: e });
      })
      .finally(() => setLoading(false));
  }, []);

  const handleLecturaChange = (puesto, value) => {
    setLecturas(prev => ({ ...prev, [puesto]: value }));
  };

  const handleFactorChange = (value) => setFactor(value);

  const factorNum = parseFloat(factor) || 1;

  // Enrich rows with client-side preview (consumo y luz)
  const rows = data.map(r => {
    const nueva = parseFloat(lecturas[r.puesto]) || 0;
    const ant   = Number(r.lecturaAnterior) || 0;
    const consumoPreview = nueva >= ant ? nueva - ant : 0;
    const luzPreview     = consumoPreview * factorNum;
    const advertencia   = nueva > 0 && ant > 0 && nueva < ant;
    return { ...r, nuevaLectura: nueva, consumoPreview, luzPreview, advertencia };
  });

  const handleGuardar = async () => {
    setSaving(true);
    try {
      const lineas = data.map(r => ({
        puesto:       r.puesto,
        lecturaActual: parseFloat(lecturas[r.puesto]) || 0,
      }));
      await gastosMantenimientoService.actualizarLecturas({ factor: factorNum, lineas });
      await cargarDatos();
      notify('Lecturas guardadas correctamente.', 'success');
    } catch (e) {
      const msg = e?.response?.data?.message ?? e?.message ?? 'Error al guardar las lecturas.';
      notify(msg, 'danger');
      logError({ module: 'LecturaLuz', message: msg, error: e });
    } finally {
      setSaving(false);
    }
  };

  const handleImprimir = () => window.print();
  const handleSalir    = () => navigate('/mantenimiento');

  return {
    user, selectedGaleria, fecha, hora,
    data, rows, loading, error,
    factor, handleFactorChange,
    lecturas, handleLecturaChange,
    saving, handleGuardar,
    handleImprimir, handleSalir,
  };
};
