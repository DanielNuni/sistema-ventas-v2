// GET  /api/usuarios  ->  lista de usuarios (solo admin)
// POST /api/usuarios  ->  crea un usuario   (solo admin)
import bcrypt from 'bcryptjs';
import { query } from '@/lib/db';
import { protegido, json, ErrorApi } from '@/lib/api-servidor';
import { textoRequerido, ROLES } from '@/lib/validaciones';

export const dynamic = 'force-dynamic';

export const GET = protegido(
  async () => {
    const usuarios = await query(
      'SELECT id, nombre, email, rol, activo, creado_en FROM usuarios ORDER BY id'
    );
    return json(usuarios);
  },
  { soloAdmin: true }
);

export const POST = protegido(
  async (request) => {
    const body = await request.json();
    const nombre = textoRequerido(body.nombre, 'Nombre');
    const email = textoRequerido(body.email, 'Correo').toLowerCase();
    const password = String(body.password ?? '');
    const rol = body.rol;

    if (!ROLES.includes(rol)) throw new ErrorApi('Rol no válido');
    if (password.length < 6) throw new ErrorApi('La contraseña debe tener al menos 6 caracteres');

    // Nunca se guarda la contraseña real: solo su versión cifrada (hash)
    const hash = await bcrypt.hash(password, 10);

    const [nuevo] = await query(
      'INSERT INTO usuarios (nombre, email, password_hash, rol) VALUES ($1, $2, $3, $4) RETURNING id',
      [nombre, email, hash, rol]
    );
    return json(nuevo, 201);
  },
  { soloAdmin: true }
);
