// PUT    /api/productos/5  ->  modifica un producto (solo admin)
// DELETE /api/productos/5  ->  "elimina" un producto (solo admin)
//
// DELETE no borra la fila: la marca como inactiva (activo = FALSE).
// Así las ventas antiguas que usaron ese producto siguen mostrándose bien.
import { query } from '@/lib/db';
import { protegido, json, ErrorApi } from '@/lib/api-servidor';
import { leerProducto, idValido } from '@/lib/validaciones';

export const dynamic = 'force-dynamic';

export const PUT = protegido(
  async (request, { params }) => {
    const id = idValido(params.id);
    const p = leerProducto(await request.json());

    const filas = await query(
      `UPDATE productos
          SET codigo = $1, nombre = $2, precio = $3, stock = $4, stock_minimo = $5, categoria_id = $6
        WHERE id = $7 AND activo = TRUE
        RETURNING id`,
      [p.codigo, p.nombre, p.precio, p.stock, p.stock_minimo, p.categoria_id, id]
    );
    if (filas.length === 0) throw new ErrorApi('Producto no encontrado', 404);
    return json({ ok: true });
  },
  { soloAdmin: true }
);

export const DELETE = protegido(
  async (request, { params }) => {
    const id = idValido(params.id);
    const filas = await query(
      'UPDATE productos SET activo = FALSE WHERE id = $1 AND activo = TRUE RETURNING id',
      [id]
    );
    if (filas.length === 0) throw new ErrorApi('Producto no encontrado', 404);
    return json({ ok: true });
  },
  { soloAdmin: true }
);
