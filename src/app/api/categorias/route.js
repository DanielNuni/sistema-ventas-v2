// GET  /api/categorias  ->  lista de categorías
// POST /api/categorias  ->  crea una categoría (solo admin)
import { query } from '@/lib/db';
import { protegido, json } from '@/lib/api-servidor';
import { textoRequerido } from '@/lib/validaciones';

export const dynamic = 'force-dynamic';

export const GET = protegido(async () => {
  const categorias = await query('SELECT id, nombre FROM categorias ORDER BY nombre');
  return json(categorias);
});

export const POST = protegido(
  async (request) => {
    const body = await request.json();
    const nombre = textoRequerido(body.nombre, 'Nombre');
    const [nueva] = await query('INSERT INTO categorias (nombre) VALUES ($1) RETURNING id, nombre', [nombre]);
    return json(nueva, 201);
  },
  { soloAdmin: true }
);
