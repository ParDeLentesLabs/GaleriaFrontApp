import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

export const useEliminarRecibos = () => {
  const navigate = useNavigate();
  const [reciboInicial, setReciboInicial] = useState('');
  const [reciboFinal, setReciboFinal] = useState('');

  const handleAceptar = () => {
    const inicio = Number(reciboInicial);
    const fin = Number(reciboFinal);

    if (!reciboInicial || !reciboFinal) {
      alert('Debe ingresar ambos rangos de recibo.');
      return;
    }

    if (Number.isNaN(inicio) || Number.isNaN(fin)) {
      alert('Los números de recibo deben ser numéricos.');
      return;
    }

    if (inicio > fin) {
      alert('El recibo inicial no puede ser mayor que el recibo final.');
      return;
    }

    alert('Proceso mock: se eliminarán recibos del ' + reciboInicial + ' al ' + reciboFinal + '.');
  };

  const handleSalir = () => {
    navigate('/mantenimiento');
  };

  return {
    reciboInicial, setReciboInicial,
    reciboFinal, setReciboFinal,
    handleAceptar, handleSalir
  };
};
