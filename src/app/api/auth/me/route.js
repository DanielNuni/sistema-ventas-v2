// GET /api/auth/me  ->  datos del usuario que tiene la sesión abierta
import { protegido, json } from '@/lib/api-servidor';

export const dynamic = 'force-dynamic';

export const GET = protegido(async (request, contexto, sesion) => {
  return json({ id: sesion.id, nombre: sesion.nombre, email: sesion.email, rol: sesion.rol });
});
