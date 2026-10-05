import { useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { esSoloConsulta, MOTIVO_SOLO_CONSULTA } from '../utils/roleUtils';

/**
 * Un botón que graba, anula, elimina o genera: el rol de consulta (Lector) lo ve apagado, con el motivo al lado, y la API lo
 * frena igual (403 SOLO_LECTURA). Es el componente común de M-16 del CODIGO 123: apagar el botón a mano en cada pantalla dejaba
 * encendido el que se olvidaba (B-39 y B-48). Si además hay otra razón para apagarlo, va en <code>disabled</code> y su
 * explicación en <code>title</code>; con el rol de consulta manda el motivo de consulta.
 */
export default function BotonQueGraba({ children, disabled = false, title, type = 'button', className = 'btn btn-primary', ...resto }) {
  const soloConsulta = esSoloConsulta(useContext(AuthContext)?.user);

  return (
    <button
      type={type}
      className={className}
      disabled={disabled || soloConsulta}
      title={soloConsulta ? MOTIVO_SOLO_CONSULTA : title}
      {...resto}
    >
      {children}
    </button>
  );
}
