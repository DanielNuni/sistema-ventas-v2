// GET  /api/productos?buscar=texto  ->  lista de productos activos
// POST /api/productos               ->  crea un producto (solo admin)
import { query } from '@/lib/db';
import { protegido, json } from '@/lib/api-servidor';
import { leerProducto } from '@/lib/validaciones';

export const dynamic = 'force-dynamic';

export const GET = protegido(async (request) => {
  const buscar = request.nextUrl.searchParams.get('buscar') || '';

  const productos = await query(
    `SELECT p.id, p.codigo, p.nombre, p.precio::float8 AS precio,
            p.stock, p.stock_minimo, p.categoria_id, c.nombre AS categoria
       FROM productos p
       LEFT JOIN categorias c ON c.id = p.categoria_id
      WHERE p.activo = TRUE
        AND ($1 = '' OR p.nombre ILIKE '%' || $1 || '%' OR p.codigo ILIKE '%' || $1 || '%')
      ORDER BY p.nombre`,
    [buscar.trim()]
  );
  return json(productos);
});

export const POST = protegido(
  async (request) => {
    const p = leerProducto(await request.json());

    const [nuevo] = await query(
      `INSERT INTO productos (codigo, nombre, precio, stock, stock_minimo, categoria_id)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING id`,
      [p.codigo, p.nombre, p.precio, p.stock, p.stock_minimo, p.categoria_id]
    );
    return json(nuevo, 201);
  },
  { soloAdmin: true }
);
