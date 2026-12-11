// GET /api/ventas/12  ->  detalle completo de una venta (la "boleta")
import { query } from '@/lib/db';
import { protegido, json, ErrorApi } from '@/lib/api-servidor';
import { idValido } from '@/lib/validaciones';

export const dynamic = 'force-dynamic';

export const GET = protegido(async (request, { params }, sesion) => {
  const id = idValido(params.id);

  const [venta] = await query(
    `SELECT v.id, v.fecha, v.subtotal::float8 AS subtotal, v.descuento::float8 AS descuento,
            v.total::float8 AS total, v.metodo_pago, v.estado, v.usuario_id,
            COALESCE(c.nombre, 'Consumidor final') AS cliente,
            c.documento AS cliente_documento,
            u.nombre AS vendedor
       FROM ventas v
       LEFT JOIN clientes c ON c.id = v.cliente_id
       JOIN usuarios u ON u.id = v.usuario_id
      WHERE v.id = $1`,
    [id]
  );

  // Un vendedor solo puede ver sus propias ventas
  if (!venta || (sesion.rol !== 'admin' && venta.usuario_id !== sesion.id)) {
    throw new ErrorApi('Venta no encontrada', 404);
  }

  const items = await query(
    `SELECT d.id, p.codigo, p.nombre, d.cantidad,
            d.precio_unitario::float8 AS precio_unitario, d.subtotal::float8 AS subtotal
       FROM detalle_venta d
       JOIN productos p ON p.id = d.producto_id
      WHERE d.venta_id = $1
      ORDER BY d.id`,
    [id]
  );

  return json({ venta, items });
});
