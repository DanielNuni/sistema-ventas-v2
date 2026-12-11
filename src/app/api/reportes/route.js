// GET /api/reportes?desde=2026-01-01&hasta=2026-01-31
//
// Devuelve en una sola respuesta todo lo necesario para el Dashboard y los Reportes.
// Si no se indican fechas, se usan los últimos 7 días.
// El administrador ve todas las ventas; el vendedor solo las suyas.
import { query } from '@/lib/db';
import { protegido, json, ErrorApi } from '@/lib/api-servidor';

export const dynamic = 'force-dynamic';

const FORMATO_FECHA = /^\d{4}-\d{2}-\d{2}$/;

export const GET = protegido(async (request, contexto, sesion) => {
  const p = request.nextUrl.searchParams;
  const desde = p.get('desde') || null;
  const hasta = p.get('hasta') || null;

  for (const f of [desde, hasta]) {
    if (f && !FORMATO_FECHA.test(f)) throw new ErrorApi('Fecha no válida (use AAAA-MM-DD)');
  }
  if (desde && hasta) {
    const dias = (Date.parse(hasta) - Date.parse(desde)) / 86400000;
    if (dias < 0) throw new ErrorApi('La fecha "desde" no puede ser posterior a "hasta"');
    if (dias > 366) throw new ErrorApi('El rango máximo es de un año');
  }

  // Parámetros comunes: $1 = desde, $2 = hasta, $3 = usuario (null = todos)
  const usuario = sesion.rol === 'admin' ? null : sesion.id;
  const parametros = [desde, hasta, usuario];

  // Estos trozos de SQL se repiten en varias consultas
  const RANGO = `v.estado = 'completada'
        AND v.fecha::date BETWEEN COALESCE($1::date, CURRENT_DATE - 6) AND COALESCE($2::date, CURRENT_DATE)
        AND ($3::int IS NULL OR v.usuario_id = $3)`;

  // Se lanzan todas las consultas a la vez (más rápido)
  const [hoy, rango, porDia, topProductos, porMetodo, stockBajo, totales] = await Promise.all([
    // Ventas de hoy
    query(
      `SELECT COUNT(*)::int AS cantidad, COALESCE(SUM(total), 0)::float8 AS total
         FROM ventas v
        WHERE v.estado = 'completada' AND v.fecha::date = CURRENT_DATE
          AND ($1::int IS NULL OR v.usuario_id = $1)`,
      [usuario]
    ),
    // Resumen del rango elegido
    query(
      `SELECT COUNT(*)::int AS cantidad,
              COALESCE(SUM(total), 0)::float8 AS total,
              COALESCE(AVG(total), 0)::float8 AS promedio
         FROM ventas v
        WHERE ${RANGO}`,
      parametros
    ),
    // Ventas día por día (incluye días sin ventas, con 0)
    query(
      `SELECT to_char(d, 'YYYY-MM-DD') AS dia,
              COUNT(v.id)::int AS cantidad,
              COALESCE(SUM(v.total), 0)::float8 AS total
         FROM generate_series(COALESCE($1::date, CURRENT_DATE - 6), COALESCE($2::date, CURRENT_DATE), '1 day') AS d
         LEFT JOIN ventas v
                ON v.fecha::date = d::date
               AND v.estado = 'completada'
               AND ($3::int IS NULL OR v.usuario_id = $3)
        GROUP BY d
        ORDER BY d`,
      parametros
    ),
    // Los 5 productos más vendidos
    query(
      `SELECT p.nombre, SUM(d.cantidad)::int AS unidades, SUM(d.subtotal)::float8 AS total
         FROM detalle_venta d
         JOIN ventas v ON v.id = d.venta_id
         JOIN productos p ON p.id = d.producto_id
        WHERE ${RANGO}
        GROUP BY p.id, p.nombre
        ORDER BY unidades DESC
        LIMIT 5`,
      parametros
    ),
    // Ventas según método de pago
    query(
      `SELECT v.metodo_pago, COUNT(*)::int AS cantidad, SUM(v.total)::float8 AS total
         FROM ventas v
        WHERE ${RANGO}
        GROUP BY v.metodo_pago
        ORDER BY total DESC`,
      parametros
    ),
    // Productos con stock igual o menor al mínimo
    query(
      `SELECT id, codigo, nombre, stock, stock_minimo
         FROM productos
        WHERE activo = TRUE AND stock <= stock_minimo
        ORDER BY stock ASC, nombre
        LIMIT 10`
    ),
    // Totales generales
    query(
      `SELECT (SELECT COUNT(*) FROM productos WHERE activo = TRUE)::int AS productos,
              (SELECT COUNT(*) FROM clientes  WHERE activo = TRUE)::int AS clientes`
    ),
  ]);

  return json({
    hoy: hoy[0],
    rango: rango[0],
    porDia,
    topProductos,
    porMetodo,
    stockBajo,
    totales: totales[0],
  });
});
