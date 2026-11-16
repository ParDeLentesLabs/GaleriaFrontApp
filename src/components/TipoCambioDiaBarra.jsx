import { useCallback, useContext, useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { tipoCambioDiaService } from '../api/services';
import { AuthContext } from '../context/AuthContext';
import { puedeCargarTipoCambioDia, puedeCorregirTipoCambioDia } from '../utils/roleUtils';

/**
 * El tipo de cambio del día, a mano en la cabecera.
 *
 * Es el valor con el que se convierten los cobros en dólares y lo escribe la oficina cada mañana.
 * Aquí se carga sin salir de la pantalla en la que se esté trabajando.
 *
 * **Desde aquí se carga una sola vez.** Una vez cargado, la cabecera solo lo muestra: corregirlo
 * obliga a ir a Mantenimiento → Tipo de Cambio, que es donde se ve el histórico y con qué valor
 * quedó cada recibo. Cambiar el valor del día no es un gesto de paso.
 *
 * El de al lado es referencial: se puede copiar con un clic, pero nunca se aplica solo.
 *
 * Verlo lo ve cualquiera. Cargar el de hoy puede también quien cobra o registra egresos; corregirlo
 * solo quien tiene el módulo Tipo de Cambio (a los demás se les dice que lo pidan a la
 * administración). El servidor aplica la misma regla.
 */
function TipoCambioDiaBarra({ referencial }) {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const user = useContext(AuthContext)?.user;
  const puedeCargar = puedeCargarTipoCambioDia(user);
  const puedeCorregir = puedeCorregirTipoCambioDia(user);
  const [vigente, setVigente] = useState(null);
  const [valor, setValor] = useState('');
  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState(false);
  const [aviso, setAviso] = useState(null);
  const [abierto, setAbierto] = useState(false);
  const [anclaIzq, setAnclaIzq] = useState(false);
  const cajaRef = useRef(null);

  // Sin fecha: el servidor usa la suya, en hora de Lima. Es la misma con la que el cobro busca el
  // valor del día, así que la cabecera y la caja nunca pueden discrepar por la zona horaria de la
  // computadora (una PC mal configurada decía «cargado» y el cobro no lo encontraba).
  // El reloj solo sale la primera vez: al volver a consultar no parpadea. Si una consulta falla se
  // queda con lo último que supo, en vez de pasar a «Sin cargar» por un corte de red.
  const cargar = useCallback(async () => {
    try {
      setVigente(await tipoCambioDiaService.obtenerVigente());
    } catch {
      // Se queda con el valor anterior.
    } finally {
      setCargando(false);
    }
  }, []);

  // La cabecera no se vuelve a montar al cambiar de pantalla y la sesión dura todo el día: si el
  // valor se cargaba en otra PC, esta seguía diciendo «Sin cargar» mientras el cobro ya funcionaba.
  // Consultar en cada cambio de pantalla lo mantiene al día sin recargar.
  useEffect(() => { cargar(); }, [cargar, pathname]);

  // Si otra pantalla lo carga o lo corrige, esta barra se entera sin recargar la página.
  useEffect(() => {
    const sync = () => cargar();
    window.addEventListener('galeia:tipo-cambio-dia', sync);
    return () => window.removeEventListener('galeia:tipo-cambio-dia', sync);
  }, [cargar]);

  // La barra vive en la cabecera y no se desmonta al cambiar de pantalla: sin esto el panel
  // quedaba abierto encima de la página a la que se iba desde el menú.
  useEffect(() => {
    if (!abierto) return undefined;
    const fuera = (e) => {
      if (cajaRef.current && !cajaRef.current.contains(e.target)) setAbierto(false);
    };
    document.addEventListener('mousedown', fuera);
    return () => document.removeEventListener('mousedown', fuera);
  }, [abierto]);

  const alternar = () => {
    // El panel cuelga hacia la izquierda desde el borde derecho del recuadro. En el teléfono el
    // recuadro queda pegado al margen izquierdo y el panel salía cortado: ahí cuelga al revés.
    const r = cajaRef.current?.getBoundingClientRect();
    setAnclaIzq(Boolean(r) && r.right < 300);
    setAbierto((v) => !v);
  };

  const guardar = async () => {
    const num = parseFloat(String(valor).replace(',', '.'));
    if (!Number.isFinite(num) || num <= 0) {
      setAviso({ tipo: 'danger', texto: 'Escribe cuántos soles vale un dólar, por ejemplo 3.4100.' });
      return;
    }
    setGuardando(true);
    setAviso(null);
    try {
      const g = await tipoCambioDiaService.guardar({ fecha: null, valor: num, observacion: null });
      setVigente(g);
      setValor('');
      setAviso({ tipo: 'success', texto: `Guardado: S/ ${Number(g.valor).toFixed(4)}` });
      window.dispatchEvent(new CustomEvent('galeia:tipo-cambio-dia'));
      setTimeout(() => { setAviso(null); setAbierto(false); }, 1800);
    } catch (e) {
      // El motivo lo pone el servidor (fuera de rango, fecha futura…); e.message es el genérico
      // de la conexión («Request failed with status code 400») y no le dice nada al usuario.
      setAviso({ tipo: 'danger', texto: e?.response?.data?.message || 'No se pudo guardar.' });
      // 409: otro lo cargó mientras tanto. Se muestra el que quedó, sin esperar a cambiar de pantalla.
      if (e?.response?.status === 409) {
        cargar();
        window.dispatchEvent(new CustomEvent('galeia:tipo-cambio-dia'));
      }
    } finally {
      setGuardando(false);
    }
  };

  const sinCargar = !cargando && !vigente;

  return (
    <div className="position-relative" ref={cajaRef}>
      <div
        className="tcd-barra d-flex align-items-center gap-1 px-1 px-sm-2 rounded"
        style={{
          height: '34px',
          background: sinCargar ? '#fff1f2' : '#eff6ff',
          border: `1px solid ${sinCargar ? '#fecdd3' : '#bfdbfe'}`,
          fontSize: '0.73rem',
          cursor: 'pointer',
          userSelect: 'none',
          justifyContent: 'center',
        }}
        onClick={alternar}
        title={vigente
          ? `Tipo de cambio de hoy: S/ ${Number(vigente.valor).toFixed(4)} · el que usan los cobros en dólares.${puedeCorregir ? ' Para corregirlo, Mantenimiento → Tipo de Cambio.' : ''}`
          : `Hoy no está cargado el tipo de cambio: no se puede cobrar en dólares. ${puedeCargar ? 'Clic para cargarlo.' : 'Lo carga la administración.'}`}
      >
        {cargando ? (
          <span className="spinner-border spinner-border-sm text-primary" style={{ width: '10px', height: '10px', borderWidth: '1.5px' }} />
        ) : vigente ? (
          <>
            <i className="bi bi-cash-coin" style={{ fontSize: '0.8rem', color: '#1d4ed8' }} />
            <span className="fw-bold d-none d-sm-inline" style={{ color: '#1d4ed8' }}>S/&nbsp;{Number(vigente.valor).toFixed(4)}</span>
            <span className="text-muted d-none d-lg-inline" style={{ fontSize: '0.65rem' }}>hoy</span>
          </>
        ) : (
          <>
            {/* La moneda y no un triángulo: el botón de errores de al lado ya es un triángulo
                rojo, y el aviso de Cobranza manda a buscar este recuadro. */}
            <i className="bi bi-cash-coin text-danger" style={{ fontSize: '0.8rem' }} />
            <span className="fw-semibold text-danger d-none d-sm-inline" style={{ fontSize: '0.7rem' }}>Sin&nbsp;cargar</span>
          </>
        )}
      </div>

      {abierto && (
        <div
          className="position-absolute bg-white shadow rounded-3 p-3"
          style={{
            top: '40px',
            ...(anclaIzq ? { left: 0 } : { right: 0 }),
            zIndex: 1055,
            width: 'min(290px, calc(100vw - 24px))',
            border: '1px solid #dee2e6',
          }}
        >
          <div className="fw-semibold mb-1" style={{ fontSize: '0.82rem' }}>
            <i className="bi bi-cash-coin text-primary me-1" />Tipo de cambio de hoy
          </div>

          {vigente ? (
            /* Ya cargado: aquí solo se mira. Corregirlo se hace en su mantenimiento, donde se ve
               el histórico y con qué valor quedó cada recibo. */
            <>
              <div className="text-center py-2">
                <div className="fw-bold" style={{ fontSize: '1.3rem', color: '#1d4ed8' }}>
                  S/ {Number(vigente.valor).toFixed(4)}
                </div>
                <div className="text-muted" style={{ fontSize: '0.7rem' }}>
                  N° {vigente.tipoCambioDiaId} · {vigente.usuario || 'sin usuario'}
                </div>
              </div>
              {puedeCorregir ? (
                <>
                  <div className="text-muted" style={{ fontSize: '0.72rem' }}>
                    Ya está cargado para hoy. Desde aquí no se cambia: si hay que corregirlo, se hace en
                    Mantenimiento → Tipo de Cambio, donde queda el histórico.
                  </div>
                  <button
                    type="button"
                    className="btn btn-outline-primary btn-sm w-100 mt-2"
                    style={{ fontSize: '0.75rem' }}
                    onClick={() => { setAbierto(false); navigate('/mantenimiento/tipo-cambio'); }}
                  >
                    <i className="bi bi-pencil-square me-1" />Ir a corregirlo
                  </button>
                </>
              ) : (
                <div className="text-muted" style={{ fontSize: '0.72rem' }}>
                  Ya está cargado para hoy. Si el valor no es el correcto, avisa a la administración:
                  es quien lo corrige.
                </div>
              )}
            </>
          ) : !puedeCargar ? (
            /* Sin el módulo Tipo de Cambio el servidor no le deja guardarlo: ofrecerle la casilla
               era dejarle escribir el valor para después responderle que no tiene acceso. */
            <div className="text-muted" style={{ fontSize: '0.72rem' }}>
              Todavía no se cargó el de hoy, y sin él no se pueden cobrar pagos en dólares. Lo carga
              la administración: avísale. Cuando lo cargue, este recuadro se pone azul al cambiar de
              pantalla.
            </div>
          ) : (
            <>
              <div className="text-muted mb-2" style={{ fontSize: '0.72rem' }}>
                Es el que usan los cobros y egresos en dólares. Lo indica la administración. Se carga
                una vez al día:{' '}
                {puedeCorregir
                  ? 'para cambiarlo después hay que ir a su mantenimiento.'
                  : 'revísalo antes de guardar, porque si queda mal lo corrige la administración.'}
              </div>

              <div className="input-group input-group-sm">
                <span className="input-group-text" style={{ fontSize: '0.75rem' }}>S/</span>
                <input
                  type="number" step="0.0001" min="0" inputMode="decimal" autoFocus
                  className="form-control text-end"
                  placeholder="Ej. 3.4100"
                  value={valor}
                  onChange={(e) => setValor(e.target.value)}
                  onKeyDown={(e) => { if (e.key === 'Enter') guardar(); if (e.key === 'Escape') setAbierto(false); }}
                />
                <button className="btn btn-primary" type="button" onClick={guardar} disabled={guardando}>
                  {guardando ? '…' : 'Guardar'}
                </button>
              </div>

              {referencial > 0 && (
                <button
                  type="button"
                  className="btn btn-link btn-sm p-0 mt-2 text-decoration-none"
                  style={{ fontSize: '0.74rem' }}
                  // Copia lo mismo que muestra el enlace. El referencial llega con seis decimales
                  // (3.397195) y el enlace promete cuatro (3.3972): sin redondear, la casilla
                  // mostraba un número distinto del que el usuario acababa de elegir.
                  onClick={() => setValor(Number(referencial).toFixed(4))}
                >
                  <i className="bi bi-arrow-left-short" />
                  Usar el referencial de al lado: S/ {Number(referencial).toFixed(4)}
                </button>
              )}
            </>
          )}

          {aviso && (
            <div className={`alert alert-${aviso.tipo} py-1 px-2 mt-2 mb-0`} style={{ fontSize: '0.74rem' }}>
              {aviso.texto}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default TipoCambioDiaBarra;
