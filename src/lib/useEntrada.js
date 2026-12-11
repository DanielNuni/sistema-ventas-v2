// ============================================================
//  useEntrada  -  Sirve para animar la ENTRADA de un elemento
//
//  Devuelve false al montar el componente y true un instante después.
//  Con eso un elemento puede empezar con opacity-0 y pasar a opacity-100
//  usando una transición de CSS (que se puede interrumpir sin saltos).
//
//    const entro = useEntrada();
//    <div className={entro ? 'opacity-100' : 'opacity-0'} />
// ============================================================
import { useEffect, useState } from 'react';

export function useEntrada() {
  const [listo, setListo] = useState(false);

  useEffect(() => {
    // Dos cuadros de animación: asegura que el navegador ya pintó el estado inicial
    let segundo;
    const primero = requestAnimationFrame(() => {
      segundo = requestAnimationFrame(() => setListo(true));
    });
    return () => {
      cancelAnimationFrame(primero);
      cancelAnimationFrame(segundo);
    };
  }, []);

  return listo;
}
