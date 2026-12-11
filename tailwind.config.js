/** @type {import('tailwindcss').Config} */
// ============================================================
//  tailwind.config.js  -  El "sistema de diseño" del proyecto
//
//  Aquí se definen UNA sola vez los colores, las fuentes y las curvas de
//  movimiento. En las pantallas se usan por nombre (bg-cartel, text-ink...),
//  así si quieres cambiar el aspecto de todo el sistema, solo tocas este archivo.
// ============================================================
module.exports = {
  content: ['./src/**/*.{js,jsx}'],

  // Los efectos "hover" solo se aplican en dispositivos con mouse.
  // En el celular, tocar un botón no deja el efecto pegado.
  future: { hoverOnlyWhenSupported: true },

  theme: {
    extend: {
      colors: {
        // Concepto: el mostrador de una tienda
        ink: { DEFAULT: '#16233B', soft: '#4A5870' }, // tinta azul de bolígrafo (texto, barra)
        cartel: { DEFAULT: '#F5C518', fuerte: '#E3B307' }, // amarillo de los cartelitos de precio
        papel: '#FBFBF8', // hojas y formularios
        meson: '#E4E8E3', // fondo de la página
        sello: '#B3261E', // errores, anulaciones
        caja: '#17694C', // éxito
      },
      fontFamily: {
        // Barlow Condensed: títulos, precios y cifras. Barlow: todo lo demás.
        display: ['"Barlow Condensed"', 'Barlow', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        sans: ['Barlow', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      transitionTimingFunction: {
        // Arranque rápido y frenado suave: la interfaz "responde" al instante
        salida: 'cubic-bezier(0.23, 1, 0.32, 1)',
        // Curva para paneles que suben desde abajo (estilo iOS)
        cajon: 'cubic-bezier(0.32, 0.72, 0, 1)',
      },
    },
  },
  plugins: [],
};
