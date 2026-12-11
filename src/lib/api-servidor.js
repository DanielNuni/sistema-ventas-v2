// ============================================================
//  src/lib/api-servidor.js  -  Utilidades para las rutas de la API
//
//  Aquí está lo que se repite en TODAS las rutas:
//    - revisar que el usuario haya iniciado sesión
//    - revisar su rol (admin / vendedor)
//    - responder los errores de forma uniforme
//  Así cada ruta solo contiene su lógica propia.
// ============================================================
import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
import { NOMBRE_COOKIE, verificarToken } from './jwt';

// Error "esperado" que se le muestra al usuario. Ej: throw new ErrorApi('Stock insuficiente', 400)
export class ErrorApi extends Error {
  constructor(mensaje, estado = 400) {
    super(mensaje);
    this.estado = estado;
  }
}

// Lee la cookie y devuelve los datos del usuario (o null si no inició sesión)
export async function obtenerSesion() {
  const token = cookies().get(NOMBRE_COOKIE)?.value;
  return verificarToken(token);
}

// Respuesta JSON
export function json(datos, estado = 200) {
  return NextResponse.json(datos, { status: estado });
}

// Envuelve una ruta: valida sesión, rol y captura errores.
//
//   export const GET  = protegido(async (request, contexto, sesion) => { ... });
//   export const POST = protegido(async (...) => { ... }, { soloAdmin: true });
export function protegido(manejador, { soloAdmin = false } = {}) {
  return async (request, contexto) => {
    const sesion = await obtenerSesion();

    if (!sesion) return json({ error: 'No has iniciado sesión' }, 401);
    if (soloAdmin && sesion.rol !== 'admin') {
      return json({ error: 'No tienes permiso para esta acción' }, 403);
    }

    try {
      return await manejador(request, contexto, sesion);
    } catch (error) {
      if (error instanceof ErrorApi) return json({ error: error.message }, error.estado);
      // Códigos de error de PostgreSQL
      if (error.code === '23505') {
        return json({ error: 'Ya existe un registro con ese valor (código, correo, etc.)' }, 409);
      }
      if (error.code === '23503') {
        return json({ error: 'El registro relacionado no existe' }, 400);
      }
      console.error(error);
      return json({ error: 'Error interno del servidor' }, 500);
    }
  };
}
