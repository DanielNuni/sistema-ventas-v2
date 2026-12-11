// POST /api/auth/login  ->  inicia sesión
import bcrypt from 'bcryptjs';
import { query } from '@/lib/db';
import { crearToken, NOMBRE_COOKIE, DURACION_HORAS } from '@/lib/jwt';
import { json } from '@/lib/api-servidor';

// Obliga a Next.js a ejecutar esta ruta en cada petición (no guardar resultados)
export const dynamic = 'force-dynamic';

export async function POST(request) {
  try {
    const { email, password } = await request.json().catch(() => ({}));

    if (!email || !password) {
      return json({ error: 'Ingresa tu correo y tu contraseña' }, 400);
    }

    const [usuario] = await query(
      'SELECT id, nombre, email, rol, password_hash FROM usuarios WHERE email = $1 AND activo = TRUE',
      [String(email).trim().toLowerCase()]
    );

    // Se compara la contraseña escrita con la versión cifrada guardada en la base
    const correcto = usuario && (await bcrypt.compare(String(password), usuario.password_hash));
    if (!correcto) {
      return json({ error: 'Correo o contraseña incorrectos' }, 401);
    }

    const datos = { id: usuario.id, nombre: usuario.nombre, email: usuario.email, rol: usuario.rol };
    const token = await crearToken(datos);

    const respuesta = json({ usuario: datos });
    respuesta.cookies.set(NOMBRE_COOKIE, token, {
      httpOnly: true,            // JavaScript del navegador no puede leer la cookie
      sameSite: 'lax',
      path: '/',
      maxAge: DURACION_HORAS * 60 * 60,
      secure: false,             // pasar a true cuando el sitio use HTTPS
    });
    return respuesta;
  } catch (error) {
    console.error(error);
    return json({ error: 'No se pudo iniciar sesión. Intenta de nuevo.' }, 500);
  }
}
