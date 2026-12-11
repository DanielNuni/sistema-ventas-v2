// ============================================================
//  src/lib/jwt.js  -  Crear y verificar el "token" de sesión
//
//  Cuando el usuario inicia sesión, el servidor le entrega un token
//  firmado (JWT) guardado en una cookie. En cada petición el servidor
//  revisa la firma: si es válida, sabe quién es el usuario.
//
//  Se usa la librería "jose" porque funciona también en el middleware.
// ============================================================
import { SignJWT, jwtVerify } from 'jose';

export const NOMBRE_COOKIE = 'sesion';
export const DURACION_HORAS = 8;

function clave() {
  const secreto = process.env.JWT_SECRET;
  if (!secreto) throw new Error('Falta la variable JWT_SECRET');
  return new TextEncoder().encode(secreto);
}

// Crea un token con los datos del usuario (id, nombre, rol...)
export async function crearToken(datos) {
  return new SignJWT(datos)
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime(`${DURACION_HORAS}h`)
    .sign(clave());
}

// Devuelve los datos del token, o null si es falso / está vencido
export async function verificarToken(token) {
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, clave());
    return payload;
  } catch {
    return null;
  }
}
