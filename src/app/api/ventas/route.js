// GET  /api/ventas?desde=2026-01-01&hasta=2026-01-31&estado=completada  ->  historial
// POST /api/ventas                                                      ->  registrar una venta
import { pool, query } from '@/lib/db';
import { protegido, json, ErrorApi } from '@/lib/api-servidor';
import { entero, numero, redondear, METODOS_PAGO } from '@/lib/validaciones';

export const dynamic = 'force-dynamic';

// ------------------------------------------------------------
//  HISTORIAL DE VENTAS
//  El administrador ve todas; el vendedor solo las suyas.
// ------------------------------------------------------------
export const GET = protegido(async (request, contexto, sesion) => {
  const p = request.nextUrl.searchParams;
  const desde = p.get('desde') || null;
  const hasta = p.get('hasta') || null;
  const estado = p.get('estado') || null;
  const soloMias = sesion.rol === 'admin' ? null : sesion.id;

  const ventas = await query(
    `SELECT v.id, v.fecha, v.total::float8 AS total, v.metodo_pago, v.estado,
            COALESCE(c.nombre, 'Consumidor final') AS cliente,
            u.nombre AS vendedor
       FROM ventas v
       LEFT JOIN clientes c ON c.id = v.cliente_id
       JOIN usuarios u ON u.id = v.usuario_id
      WHERE ($1::date IS NULL OR v.fecha >= $1::date)
        AND ($2::date IS NULL OR v.fecha <  $2::date + 1)
        AND ($3::text IS NULL OR v.estado = $3)
        AND ($4::int  IS NULL OR v.usuario_id = $4)
      ORDER BY v.fecha DESC
      LIMIT 200`,
    [desde, hasta, estado, soloMias]
  );
  return json(ventas);
});

// ------------------------------------------------------------
//  REGISTRAR UNA VENTA
//
//  El navegador envía:
//    { cliente_id, metodo_pago, descuento, items: [{ producto_id, cantidad }] }
//
//  Todo ocurre dentro de una TRANSACCIÓN: o se guarda todo
//  (venta + detalle + descuento de stock) o no se guarda nada.
//  El precio NO se toma del navegador: se lee de la base de datos.
// ------------------------------------------------------------
export const POST = protegido(async (request, contexto, sesion) => {
  const body = await request.json();

  // 1) Validar los datos recibidos
  const items = Array.isArray(body.items) ? body.items : [];
  if (items.length === 0) throw new ErrorApi('Agrega al menos un producto a la venta');

  if (!METODOS_PAGO.includes(body.metodo_pago)) throw new ErrorApi('Método de pago no válido');
  const clienteId = body.cliente_id ? entero(body.cliente_id, 'Cliente', 1) : null;
  const descuento = numero(body.descuento ?? 0, 'Descuento', 0);

  // Si el mismo producto llegó dos veces, se suman las cantidades
  const cantidades = new Map();
  for (const item of items) {
    const id = entero(item.producto_id, 'Producto', 1);
    const cantidad = entero(item.cantidad, 'Cantidad', 1);
    cantidades.set(id, (cantidades.get(id) || 0) + cantidad);
  }

  // 2) Abrir la transacción
  const conexion = await pool.connect();
  try {
    await conexion.query('BEGIN');

    // Bloquea las filas de esos productos (FOR UPDATE) para que dos ventas
    // simultáneas no vendan el mismo stock dos veces.
    const { rows: productos } = await conexion.query(
      `SELECT id, nombre, precio, stock
         FROM productos
        WHERE id = ANY($1::int[]) AND activo = TRUE
        FOR UPDATE`,
      [[...cantidades.keys()]]
    );
    if (productos.length !== cantidades.size) {
      throw new ErrorApi('Uno de los productos ya no está disponible');
    }

    // 3) Calcular líneas y totales
    let subtotal = 0;
    const lineas = [];
    for (const prod of productos) {
      const cantidad = cantidades.get(prod.id);
      if (prod.stock < cantidad) {
        throw new ErrorApi(`Stock insuficiente de "${prod.nombre}" (disponible: ${prod.stock})`);
      }
      const precio = Number(prod.precio);
      const importe = redondear(precio * cantidad);
      subtotal += importe;
      lineas.push({ producto_id: prod.id, cantidad, precio, importe });
    }
    subtotal = redondear(subtotal);
    if (descuento > subtotal) throw new ErrorApi('El descuento no puede ser mayor al subtotal');
    const total = redondear(subtotal - descuento);

    // 4) Guardar la cabecera de la venta
    const { rows } = await conexion.query(
      `INSERT INTO ventas (cliente_id, usuario_id, subtotal, descuento, total, metodo_pago)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING id`,
      [clienteId, sesion.id, subtotal, descuento, total, body.metodo_pago]
    );
    const ventaId = rows[0].id;

    // 5) Guardar cada línea y descontar el stock
    for (const l of lineas) {
      await conexion.query(
        `INSERT INTO detalle_venta (venta_id, producto_id, cantidad, precio_unitario, subtotal)
         VALUES ($1, $2, $3, $4, $5)`,
        [ventaId, l.producto_id, l.cantidad, l.precio, l.importe]
      );
      await conexion.query('UPDATE productos SET stock = stock - $1 WHERE id = $2', [
        l.cantidad,
        l.producto_id,
      ]);
    }

    await conexion.query('COMMIT');
    return json({ id: ventaId }, 201);
  } catch (error) {
    await conexion.query('ROLLBACK'); // algo falló: deshacer todo
    throw error;
  } finally {
    conexion.release(); // devolver la conexión al pool
  }
});
