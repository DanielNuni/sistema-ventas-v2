// ============================================================
//  src/lib/api.js  -  Función para llamar a la API desde las pantallas
//
//  Uso:
//    const productos = await api('/api/productos');
//    await api('/api/productos', { method: 'POST', body: { nombre: 'Leche' } });
//
//  - Convierte el body a JSON automáticamente
//  - Si la sesión venció (401) manda al login
//  - Si hay un error, lanza un Error con el mensaje del servidor
// ============================================================
export async function api(url, { body, ...opciones } = {}) {
  const respuesta = await fetch(url, {
    headers: { 'Content-Type': 'application/json' },
    ...opciones,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  const datos = await respuesta.json().catch(() => ({}));

  if (respuesta.status === 401 && !url.includes('/auth/login')) {
    window.location.href = '/login';
    throw new Error('Tu sesión terminó. Inicia sesión de nuevo.');
  }
  if (!respuesta.ok) {
    throw new Error(datos.error || 'Ocurrió un error en el servidor');
  }
  return datos;
}
