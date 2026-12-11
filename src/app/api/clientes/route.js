// GET  /api/clientes?buscar=texto  ->  lista de clientes activos
// POST /api/clientes               ->  registra un cliente
import { query } from '@/lib/db';
import { protegido, json } from '@/lib/api-servidor';
import { leerCliente } from '@/lib/validaciones';

export const dynamic = 'force-dynamic';

export const GET = protegido(async (request) => {
  const buscar = request.nextUrl.searchParams.get('buscar') || '';

  const clientes = await query(
    `SELECT id, nombre, documento, telefono, email
       FROM clientes
      WHERE activo = TRUE
        AND ($1 = '' OR nombre ILIKE '%' || $1 || '%' OR documento ILIKE '%' || $1 || '%')
      ORDER BY nombre`,
    [buscar.trim()]
  );
  return json(clientes);
});

export const POST = protegido(async (request) => {
  const c = leerCliente(await request.json());

  const [nuevo] = await query(
    `INSERT INTO clientes (nombre, documento, telefono, email)
     VALUES ($1, $2, $3, $4)
     RETURNING id`,
    [c.nombre, c.documento, c.telefono, c.email]
  );
  return json(nuevo, 201);
});
