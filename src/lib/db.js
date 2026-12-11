// ============================================================
//  src/lib/db.js  -  Conexión a PostgreSQL
//
//  Un "pool" es un grupo de conexiones reutilizables. Se crea una
//  sola vez y todas las rutas de la API lo comparten.
// ============================================================
import { Pool } from 'pg';

// globalThis evita crear varios pools cuando Next.js recarga el código en desarrollo
const global = globalThis;

export const pool =
  global.__poolVentas ||
  new Pool({ 
    connectionString: process.env.DATABASE_URL, 
    ssl:
      process.env.NODE_ENV === 'production' &&
      !process.env.DATABASE_URL?.includes('@db:')
        ? { rejectUnauthorized: false } 
        : false,
   });

global.__poolVentas = pool;

// Ejecuta una consulta SQL y devuelve solo las filas.
//   const filas = await query('SELECT * FROM productos WHERE id = $1', [5]);
// Los $1, $2... se reemplazan por los valores del arreglo (evita "SQL injection").
export async function query(texto, parametros = []) {
  const resultado = await pool.query(texto, parametros);
  return resultado.rows;
}
