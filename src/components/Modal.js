'use client';
// ============================================================
//  Modal  -  Ventana emergente para formularios
//    Celular: sube desde abajo ocupando todo el ancho.
//    Computadora: aparece al centro.
//  Se cierra con la X, tocando fuera o con la tecla Esc.
//
//  Detalle de movimiento: con el mouse/dedo la ventana se despide con una
//  animación corta (170 ms); con la tecla Esc se cierra al instante, porque
//  una acción de teclado debe sentirse inmediata.
// ============================================================
import { useCallback, useEffect, useRef, useState } from 'react';
import { useEntrada } from '@/lib/useEntrada';
import { IconoCerrar } from './Iconos';

export default function Modal({ titulo, onCerrar, children }) {
  const entro = useEntrada();
  const [cerrando, setCerrando] = useState(false);

  // Guardamos la última versión de onCerrar para no reiniciar el efecto en cada render
  const alCerrar = useRef(onCerrar);
  alCerrar.current = onCerrar;

  const estado = cerrando ? 'cerrando' : entro ? 'abierto' : 'inicial';

  // Cierre con animación (X o clic fuera)
  const cerrar = useCallback(() => {
    setCerrando(true);
    setTimeout(() => alCerrar.current(), 170);
  }, []);

  useEffect(() => {
    // Esc: cierre inmediato
    const alPresionar = (e) => e.key === 'Escape' && alCerrar.current();
    document.addEventListener('keydown', alPresionar);
    document.body.style.overflow = 'hidden'; // la página de atrás no se desplaza
    return () => {
      document.removeEventListener('keydown', alPresionar);
      document.body.style.overflow = '';
    };
  }, []);

  return (
    <div
      data-estado={estado}
      className="modal-fondo fixed inset-0 z-50 flex items-end justify-center bg-ink/55 sm:items-center sm:p-4"
      onClick={cerrar}
    >
      <div
        data-estado={estado}
        role="dialog"
        aria-modal="true"
        aria-label={titulo}
        className="modal-panel max-h-[92vh] w-full overflow-y-auto rounded-t-xl border border-ink/20 bg-papel p-5 sm:max-w-lg sm:rounded-lg"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-4 flex items-center justify-between gap-3">
          <h2 className="font-display text-2xl font-bold leading-tight">{titulo}</h2>
          <button
            onClick={cerrar}
            aria-label="Cerrar ventana"
            className="-mr-2 flex h-11 w-11 items-center justify-center rounded-md text-ink-soft transition-colors duration-150 hover:bg-ink/10 hover:text-ink"
          >
            <IconoCerrar />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
