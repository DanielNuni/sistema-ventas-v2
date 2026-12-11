// ============================================================
//  middleware.js  -  Guardia de entrada
//
//  Se ejecuta ANTES de cada petición. Si el usuario no inició sesión
//  lo manda a /login (páginas) o responde 401 (API).
//  Además, cada ruta de la API vuelve a revisar la sesión por seguridad.
// ============================================================
import { NextResponse } from 'next/server';
import { NOMBRE_COOKIE, verificarToken } from '@/lib/jwt';

// Rutas que se pueden ver sin iniciar sesión
const RUTAS_PUBLICAS = ['/login', '/api/auth/login'];

export async function middleware(request) {
  const { pathname } = request.nextUrl;
  const token = request.cookies.get(NOMBRE_COOKIE)?.value;
  const sesion = await verificarToken(token);
  const esPublica = RUTAS_PUBLICAS.includes(pathname);
  const esApi = pathname.startsWith('/api/');

  // Sin sesión y ruta privada
  if (!sesion && !esPublica) {
    if (esApi) {
      return NextResponse.json({ error: 'No has iniciado sesión' }, { status: 401 });
    }
    return NextResponse.redirect(new URL('/login', request.url));
  }

  // Con sesión y entra a /login -> mandarlo al inicio
  if (sesion && pathname === '/login') {
    return NextResponse.redirect(new URL('/dashboard', request.url));
  }

  return NextResponse.next();
}

// A qué rutas se aplica (se excluyen archivos internos de Next.js)
export const config = {
  matcher: ['/((?!_next/static|_next/image|icon.svg|favicon.ico).*)'],
};
