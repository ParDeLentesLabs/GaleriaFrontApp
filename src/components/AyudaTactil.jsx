import { useEffect, useRef, useState } from 'react';

/** Lo que al tocarlo ya hace algo: la explicación sale solo si se mantiene presionado. */
const INTERACTIVO = 'button, a[href], input, select, textarea, label, summary, [role="button"], [role="tab"], [role="link"]';
const MANTENER_MS = 450;
const VISIBLE_MS = 3500;
const MOVIMIENTO_MAX = 10;

/**
 * En una pantalla táctil no hay «pasar el mouse», así que las explicaciones que el sistema pone en
 * el atributo `title` (qué hace un botón con ícono, el detalle de una insignia, el ejemplo de un
 * marcador) no se veían nunca. Este componente las muestra en una burbuja:
 * - al tocar algo que no es un botón ni un enlace (una insignia, un ícono, un texto con ayuda);
 * - al mantener presionado un botón o un enlace (el toque corto sigue haciendo lo de siempre).
 * Con mouse no hace nada: ahí el navegador ya muestra el `title`.
 */
export default function AyudaTactil() {
  const [burbuja, setBurbuja] = useState(null);
  const estado = useRef({ timer: null, ocultar: null, x: 0, y: 0, el: null, mostrado: false });

  useEffect(() => {
    const e = estado.current;
    const limpiar = () => { clearTimeout(e.timer); e.timer = null; };
    const mostrar = (el) => {
      const texto = (el.getAttribute('title') || el.getAttribute('data-ayuda') || '').trim();
      if (!texto) return;
      const r = el.getBoundingClientRect();
      const arriba = r.top > 90;
      setBurbuja({
        texto,
        left: Math.min(Math.max(12, r.left + r.width / 2 - 140), window.innerWidth - 292),
        top: arriba ? undefined : r.bottom + 8,
        bottom: arriba ? window.innerHeight - r.top + 8 : undefined,
      });
      e.mostrado = true;
      clearTimeout(e.ocultar);
      e.ocultar = setTimeout(() => setBurbuja(null), VISIBLE_MS);
    };

    const alBajar = (ev) => {
      if (ev.pointerType !== 'touch') return;
      setBurbuja(null);
      limpiar();
      e.mostrado = false;
      const el = ev.target instanceof Element ? ev.target.closest('[title], [data-ayuda]') : null;
      e.el = el;
      if (!el) return;
      e.x = ev.clientX; e.y = ev.clientY;
      const interactivo = el.matches(INTERACTIVO) || !!el.closest(INTERACTIVO);
      if (interactivo) e.timer = setTimeout(() => mostrar(el), MANTENER_MS);
    };
    const alMover = (ev) => {
      if (ev.pointerType !== 'touch' || !e.el) return;
      if (Math.abs(ev.clientX - e.x) > MOVIMIENTO_MAX || Math.abs(ev.clientY - e.y) > MOVIMIENTO_MAX) {
        limpiar(); e.el = null;
      }
    };
    const alSubir = (ev) => {
      if (ev.pointerType !== 'touch') return;
      const el = e.el;
      limpiar();
      if (el && !e.mostrado && !(el.matches(INTERACTIVO) || el.closest(INTERACTIVO))) mostrar(el);
      e.el = null;
    };
    const alCancelar = () => { limpiar(); e.el = null; };
    // Tras mantener presionado, el teléfono abre su menú (copiar, abrir enlace…): no hace falta.
    const alMenu = (ev) => { if (e.mostrado) ev.preventDefault(); };
    const alDesplazar = () => setBurbuja(null);

    document.addEventListener('pointerdown', alBajar, true);
    document.addEventListener('pointermove', alMover, true);
    document.addEventListener('pointerup', alSubir, true);
    document.addEventListener('pointercancel', alCancelar, true);
    document.addEventListener('contextmenu', alMenu, true);
    window.addEventListener('scroll', alDesplazar, true);
    return () => {
      limpiar();
      clearTimeout(e.ocultar);
      document.removeEventListener('pointerdown', alBajar, true);
      document.removeEventListener('pointermove', alMover, true);
      document.removeEventListener('pointerup', alSubir, true);
      document.removeEventListener('pointercancel', alCancelar, true);
      document.removeEventListener('contextmenu', alMenu, true);
      window.removeEventListener('scroll', alDesplazar, true);
    };
  }, []);

  if (!burbuja) return null;
  return (
    <div className="ayuda-tactil" role="tooltip" style={{ left: burbuja.left, top: burbuja.top, bottom: burbuja.bottom }}>
      {burbuja.texto}
    </div>
  );
}
