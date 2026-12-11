// Un dato importante (ej: "Venta promedio: Bs 15.63"), sin caja propia.
// Se coloca dentro de una .hoja o del visor de caja; ahí se separan con líneas finas.
//   <DatoResumen titulo="Venta promedio" valor="Bs 15.63" detalle="por venta" />
//   <DatoResumen oscuro ... />   -> versión para fondo azul tinta
export default function DatoResumen({ titulo, valor, detalle, oscuro = false }) {
  return (
    <div>
      <p className={`text-sm ${oscuro ? 'text-papel/70' : 'text-ink-soft'}`}>{titulo}</p>
      <p className="font-display text-3xl font-bold leading-tight tabular-nums sm:text-4xl">{valor}</p>
      {detalle && <p className={`text-sm ${oscuro ? 'text-papel/70' : 'text-ink-soft'}`}>{detalle}</p>}
    </div>
  );
}
