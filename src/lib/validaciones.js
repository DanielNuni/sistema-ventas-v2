// ============================================================
//  src/lib/validaciones.js  -  Revisar los datos que llegan del formulario
//
//  Nunca hay que confiar en lo que envía el navegador: aquí se revisa
//  cada campo y, si algo está mal, se lanza un error con un mensaje claro.
// ============================================================
import { ErrorApi } from './api-servidor';

// Texto obligatorio: devuelve el texto sin espacios sobrantes o lanza error
export function textoRequerido(valor, nombreCampo) {
  const texto = String(valor ?? '').trim();
  if (!texto) throw new ErrorApi(`El campo "${nombreCampo}" es obligatorio`);
  return texto;
}

// Texto opcional: devuelve el texto o null si viene vacío
export function textoOpcional(valor) {
  const texto = String(valor ?? '').trim();
  return texto || null;
}

// Número que debe ser >= minimo
export function numero(valor, nombreCampo, minimo = 0) {
  const n = Number(valor);
  if (valor === '' || valor === null || valor === undefined || Number.isNaN(n) || n < minimo) {
    throw new ErrorApi(`"${nombreCampo}" debe ser un número mayor o igual a ${minimo}`);
  }
  return n;
}

// Entero (sin decimales) que debe ser >= minimo
export function entero(valor, nombreCampo, minimo = 0) {
  const n = numero(valor, nombreCampo, minimo);
  if (!Number.isInteger(n)) throw new ErrorApi(`"${nombreCampo}" debe ser un número entero`);
  return n;
}

// Id que llega en la URL (/api/productos/5). Debe ser un entero positivo.
export function idValido(valor) {
  const n = Number(valor);
  if (!Number.isInteger(n) || n < 1) throw new ErrorApi('Identificador no válido', 400);
  return n;
}

// Redondea a 2 decimales (para dinero)
export function redondear(n) {
  return Math.round((n + Number.EPSILON) * 100) / 100;
}

// ---------- Validadores de cada entidad ----------

export function leerProducto(body) {
  return {
    codigo: textoRequerido(body.codigo, 'Código'),
    nombre: textoRequerido(body.nombre, 'Nombre'),
    precio: numero(body.precio, 'Precio', 0),
    stock: entero(body.stock, 'Stock', 0),
    stock_minimo: entero(body.stock_minimo ?? 5, 'Stock mínimo', 0),
    categoria_id: body.categoria_id ? entero(body.categoria_id, 'Categoría', 1) : null,
  };
}

export function leerCliente(body) {
  return {
    nombre: textoRequerido(body.nombre, 'Nombre'),
    documento: textoOpcional(body.documento),
    telefono: textoOpcional(body.telefono),
    email: textoOpcional(body.email),
  };
}

export const ROLES = ['admin', 'vendedor'];
export const METODOS_PAGO = ['efectivo', 'qr', 'tarjeta', 'transferencia'];
