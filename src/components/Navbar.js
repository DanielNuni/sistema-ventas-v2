'use client';
// ============================================================
//  Navbar  -  Barra superior de navegación (azul tinta)
//    Computadora: enlaces en línea; el enlace activo lleva una barra amarilla abajo.
//    Celular:     botón de menú que despliega los enlaces.
// ============================================================
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useState } from 'react';
import Marca from './Marca';
import { IconoCerrar, IconoMenu } from './Iconos';

const ENLACES = [
  { href: '/dashboard', texto: 'Inicio' },
  { href: '/ventas', texto: 'Ventas' },
  { href: '/productos', texto: 'Productos' },
  { href: '/clientes', texto: 'Clientes' },
  { href: '/reportes', texto: 'Reportes' },
  { href: '/usuarios', texto: 'Usuarios', soloAdmin: true },
];

export default function Navbar({ usuario }) {
  const ruta = usePathname();
  const router = useRouter();
  const [menuAbierto, setMenuAbierto] = useState(false);

  const enlaces = ENLACES.filter((e) => !e.soloAdmin || usuario.rol === 'admin');
  const estaActivo = (href) => ruta === href || ruta.startsWith(href + '/');

  async function cerrarSesion() {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.push('/login');
    router.refresh();
  }

  // Foco visible en amarillo (el anillo azul no se vería sobre fondo azul)
  const foco = 'focus-visible:outline-cartel';

  return (
    <header className="sticky top-0 z-40 bg-ink text-papel print:hidden">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-4 px-4">
        <Link
          href="/dashboard"
          className={`flex items-center gap-2.5 rounded-sm font-display text-[22px] font-bold leading-none ${foco}`}
        >
          <Marca tamano={26} />
          Sistema de Ventas
        </Link>

        {/* Enlaces (solo computadora) */}
        <nav className="hidden h-full items-stretch md:flex" aria-label="Principal">
          {enlaces.map((e) => {
            const activo = estaActivo(e.href);
            return (
              <Link
                key={e.href}
                href={e.href}
                aria-current={activo ? 'page' : undefined}
                className={`relative flex items-center px-3.5 text-[15px] font-medium transition-colors duration-150 ${foco} ${
                  activo ? 'text-papel' : 'text-papel/70 hover:text-papel'
                }`}
              >
                {e.texto}
                {/* Barra amarilla: crece desde la izquierda (solo transform) */}
                <span
                  className={`absolute inset-x-3.5 bottom-0 h-[3px] origin-left bg-cartel transition-transform duration-200 ease-salida ${
                    activo ? 'scale-x-100' : 'scale-x-0'
                  }`}
                />
              </Link>
            );
          })}
        </nav>

        {/* Usuario y salir (solo computadora) */}
        <div className="hidden items-center gap-3 md:flex">
          <span className="text-sm text-papel/80">
            {usuario.nombre}
            <span className="ml-1.5 rounded-[3px] bg-papel/15 px-1.5 py-0.5 text-xs font-medium">{usuario.rol}</span>
          </span>
          <button
            onClick={cerrarSesion}
            className={`min-h-9 rounded-md border border-papel/30 px-3 text-sm font-medium transition-colors duration-150 hover:bg-papel/10 ${foco}`}
          >
            Salir
          </button>
        </div>

        {/* Botón de menú (solo celular) */}
        <button
          onClick={() => setMenuAbierto(!menuAbierto)}
          className={`-mr-2 flex h-11 w-11 items-center justify-center rounded-md transition-transform duration-100 active:scale-95 md:hidden ${foco}`}
          aria-label={menuAbierto ? 'Cerrar menú' : 'Abrir menú'}
          aria-expanded={menuAbierto}
          aria-controls="menu-celular"
        >
          {menuAbierto ? <IconoCerrar width={24} height={24} /> : <IconoMenu width={24} height={24} />}
        </button>
      </div>

      {/* Menú desplegable (solo celular).
          Siempre está en la página; se muestra con opacidad + un pequeño desplazamiento. */}
      <nav
        id="menu-celular"
        aria-label="Principal"
        className={`absolute inset-x-0 top-full border-t border-papel/15 bg-ink px-4 pb-4 pt-2 shadow-lg transition-[opacity,transform,visibility] duration-200 ease-salida md:hidden ${
          menuAbierto ? 'visible translate-y-0 opacity-100' : 'invisible -translate-y-2 opacity-0'
        }`}
      >
        <div className="flex flex-col">
          {enlaces.map((e) => {
            const activo = estaActivo(e.href);
            return (
              <Link
                key={e.href}
                href={e.href}
                onClick={() => setMenuAbierto(false)}
                aria-current={activo ? 'page' : undefined}
                className={`flex min-h-12 items-center border-l-4 pl-3 text-lg font-medium ${foco} ${
                  activo ? 'border-cartel text-papel' : 'border-transparent text-papel/75'
                }`}
              >
                {e.texto}
              </Link>
            );
          })}
        </div>
        <div className="mt-3 flex items-center justify-between border-t border-papel/15 pt-3">
          <span className="text-sm text-papel/80">
            {usuario.nombre}
            <span className="ml-1.5 rounded-[3px] bg-papel/15 px-1.5 py-0.5 text-xs font-medium">{usuario.rol}</span>
          </span>
          <button
            onClick={cerrarSesion}
            className={`min-h-11 rounded-md border border-papel/30 px-4 text-sm font-medium ${foco}`}
          >
            Salir
          </button>
        </div>
      </nav>
    </header>
  );
}
