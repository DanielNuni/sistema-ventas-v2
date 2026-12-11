// POST /api/auth/logout  ->  cierra sesión (borra la cookie)
import { json } from '@/lib/api-servidor';
import { NOMBRE_COOKIE } from '@/lib/jwt';

export const dynamic = 'force-dynamic';

export async function POST() {
  const respuesta = json({ ok: true });
  respuesta.cookies.set(NOMBRE_COOKIE, '', { path: '/', maxAge: 0 });
  return respuesta;
}
