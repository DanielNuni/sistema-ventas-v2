// ============================================================
//  src/lib/formato.js  -  Mostrar dinero y fechas de forma legible
// ============================================================

// 1234.5 -> "Bs 1234.50"
export function bs(valor) {
  return `Bs ${Number(valor || 0).toFixed(2)}`;
}

// "2026-12-02T19:30:00Z" -> "02/12/2026 15:30"  (hora de Bolivia)
export function fechaHora(texto) {
  return new Date(texto).toLocaleString('es-BO', {
    timeZone: 'America/La_Paz',
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });
}

// "2026-12-02" -> "02/12"
export function diaCorto(textoAAAAMMDD) {
  const [, mes, dia] = textoAAAAMMDD.split('-');
  return `${dia}/${mes}`;
}

// Fecha de hoy (o de hace N días) en formato AAAA-MM-DD, para los filtros
export function fechaISO(diasAtras = 0) {
  const f = new Date(Date.now() - diasAtras * 86400000);
  return f.toLocaleDateString('en-CA', { timeZone: 'America/La_Paz' });
}

export const NOMBRE_METODO = {
  efectivo: 'Efectivo',
  qr: 'QR',
  tarjeta: 'Tarjeta',
  transferencia: 'Transferencia',
};
