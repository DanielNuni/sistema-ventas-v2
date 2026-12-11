// PUT    /api/clientes/5  ->  modifica un cliente
// DELETE /api/clientes/5  ->  "elimina" un cliente (solo admin; queda inactivo)
import { query } from '@/lib/db';
import { protegido, json, ErrorApi } from '@/lib/api-servidor';
import { leerCliente, idValido } from '@/lib/validaciones';

export const dynamic = 'force-dynamic';

export const PUT = protegido(async (request, { params }) => {
  const id = idValido(params.id);
  const c = leerCliente(await request.json());

  const filas = await query(
    `UPDATE clientes
        SET nombre = $1, documento = $2, telefono = $3, email = $4
      WHERE id = $5 AND activo = TRUE
      RETURNING id`,
    [c.nombre, c.documento, c.telefono, c.email, id]
  );
  if (filas.length === 0) throw new ErrorApi('Cliente no encontrado', 404);
  return json({ ok: true });
});

export const DELETE = protegido(
  async (request, { params }) => {
    const id = idValido(params.id);
    const filas = await query(
      'UPDATE clientes SET activo = FALSE WHERE id = $1 AND activo = TRUE RETURNING id',
      [id]
    );
    if (filas.length === 0) throw new ErrorApi('Cliente no encontrado', 404);
    return json({ ok: true });
  },
  { soloAdmin: true }
);
