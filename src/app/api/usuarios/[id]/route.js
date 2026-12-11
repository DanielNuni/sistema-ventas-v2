// PUT /api/usuarios/3  ->  cambia rol, estado (activo) y/o contraseña (solo admin)
import bcrypt from 'bcryptjs';
import { query } from '@/lib/db';
import { protegido, json, ErrorApi } from '@/lib/api-servidor';
import { idValido, ROLES } from '@/lib/validaciones';

export const dynamic = 'force-dynamic';

export const PUT = protegido(
  async (request, { params }, sesion) => {
    const id = idValido(params.id);
    const body = await request.json();

    // El administrador no puede quitarse a sí mismo el acceso (se quedaría sin cuenta)
    if (id === sesion.id && (body.activo === false || (body.rol && body.rol !== 'admin'))) {
      throw new ErrorApi('No puedes desactivarte ni quitarte el rol de administrador a ti mismo');
    }

    // Solo se modifican los campos que llegaron
    const cambios = [];
    const valores = [];

    if (body.rol !== undefined) {
      if (!ROLES.includes(body.rol)) throw new ErrorApi('Rol no válido');
      valores.push(body.rol);
      cambios.push(`rol = $${valores.length}`);
    }
    if (body.activo !== undefined) {
      valores.push(Boolean(body.activo));
      cambios.push(`activo = $${valores.length}`);
    }
    if (body.password) {
      if (String(body.password).length < 6) {
        throw new ErrorApi('La contraseña debe tener al menos 6 caracteres');
      }
      valores.push(await bcrypt.hash(String(body.password), 10));
      cambios.push(`password_hash = $${valores.length}`);
    }
    if (cambios.length === 0) throw new ErrorApi('No hay cambios para guardar');

    valores.push(id);
    const filas = await query(
      `UPDATE usuarios SET ${cambios.join(', ')} WHERE id = $${valores.length} RETURNING id`,
      valores
    );
    if (filas.length === 0) throw new ErrorApi('Usuario no encontrado', 404);
    return json({ ok: true });
  },
  { soloAdmin: true }
);
