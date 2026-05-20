import { useState, useMemo } from 'react';
import { controlCobranzaUsuariosRowsMock } from '../../../../data/comprobantesSubmodulosMock';

export const useControlCobranza = () => {
  const [usuario, setUsuario] = useState('Todos');
  const [estadoMarcado, setEstadoMarcado] = useState('todos');
  const [tipoConcepto, setTipoConcepto] = useState('todos');

  const rows = useMemo(() => {
    return controlCobranzaUsuariosRowsMock.filter((r) => {
      const matchUsuario = usuario === 'Todos' || r.nombre.toLowerCase().includes(usuario.toLowerCase());
      const matchEstado =
        estadoMarcado === 'todos' ||
        (estadoMarcado === 'marcados' && r.marcar) ||
        (estadoMarcado === 'sin-marcar' && !r.marcar);
      const matchTipo =
        tipoConcepto === 'todos' ||
        (tipoConcepto === 'alquiler' && r.concepto.toUpperCase() === 'ALQUILER') ||
        (tipoConcepto === 'mantenimiento' && r.concepto.toUpperCase() === 'MANTENIMIENTO');
      return matchUsuario && matchEstado && matchTipo;
    });
  }, [usuario, estadoMarcado, tipoConcepto]);

  return {
    usuario, setUsuario,
    estadoMarcado, setEstadoMarcado,
    tipoConcepto, setTipoConcepto,
    rows
  };
};
