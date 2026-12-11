// ============================================================
//  src/app/layout.js  -  Estructura base de TODAS las páginas
// ============================================================

// Fuentes instaladas con el proyecto (paquete @fontsource): funcionan sin internet
import '@fontsource/barlow/400.css';
import '@fontsource/barlow/500.css';
import '@fontsource/barlow/600.css';
import '@fontsource/barlow/700.css';
import '@fontsource/barlow-condensed/600.css';
import '@fontsource/barlow-condensed/700.css';

import './globals.css';

export const metadata = {
  title: 'Sistema de Ventas',
  description: 'Sistema de ventas: productos, clientes, ventas y reportes',
};

// "viewport" hace que la página se adapte al ancho del celular
export const viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#16233B',
};

export default function RootLayout({ children }) {
  return (
    <html lang="es">
      <body>{children}</body>
    </html>
  );
}
