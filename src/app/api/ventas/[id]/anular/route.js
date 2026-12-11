// POST /api/ventas/12/anular  ->  anula una venta y devuelve el stock (solo admin)
import { pool } from '@/lib/db';
import { protegido, json, ErrorApi } from '@/lib/api-servidor';
import { idValido } from '@/lib/validaciones';

export const dynamic = 'force-dynamic';

export const POST = protegido(
  async (request, { params }) => {
    const id = idValido(params.id);
    const conexion = await pool.connect();

    try {
      await conexion.query('BEGIN');

      const { rows } = await conexion.query('SELECT estado FROM ventas WHERE id = $1 FOR UPDATE', [id]);
      if (rows.length === 0) throw new ErrorApi('Venta no encontrada', 404);
      if (rows[0].estado === 'anulada') throw new ErrorApi('Esta venta ya estaba anulada');

      // 1) Marcar la venta como anulada
      await conexion.query("UPDATE ventas SET estado = 'anulada' WHERE id = $1", [id]);

      // 2) Devolver al inventario los productos que se habían vendido
      await conexion.query(
        `UPDATE productos p
            SET stock = p.stock + d.cantidad
           FROM detalle_venta d
          WHERE d.producto_id = p.id AND d.venta_id = $1`,
        [id]
      );

      await conexion.query('COMMIT');
      return json({ ok: true });
    } catch (error) {
      await conexion.query('ROLLBACK');
      throw error;
    } finally {
      conexion.release();
    }
  },
  { soloAdmin: true }
);
