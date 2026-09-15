import { useLayoutEffect } from 'react';

/** Desde este ancho la grilla y el panel van lado a lado (el mismo corte que PantallaCompleta.css). */
export const ANCHO_LADO_A_LADO = 1200;

/**
 * Las pantallas de trabajo ocupan el alto de la ventana, como el formulario maximizado de FoxPro: solo
 * se desplaza la grilla y el panel queda entero a la vista. La altura se pone en el elemento, sin
 * estado, para no volver a dibujar la grilla cada vez que cambia el tamaño de la ventana.
 */
export default function useAltoDeVentana(ref, listo) {
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    const ajustar = () => {
      if (window.innerWidth < ANCHO_LADO_A_LADO) {
        el.style.height = '';
        return;
      }
      const arriba = el.getBoundingClientRect().top + window.scrollY;
      // 32: el margen inferior del contenedor de la página, para que ella no se desplace.
      el.style.height = `${Math.max(460, window.innerHeight - arriba - 32)}px`;
    };
    ajustar();
    window.addEventListener('resize', ajustar);
    return () => window.removeEventListener('resize', ajustar);
  }, [ref, listo]);
}
