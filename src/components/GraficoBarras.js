// ============================================================
//  GraficoBarras  -  Gráfico de barras hecho solo con HTML y CSS
//  (sin librerías externas, para que sea fácil de entender).
//
//  datos = [{ etiqueta: '01/12', valor: 150 }, { etiqueta: '02/12', valor: 80 }]
//  resaltarUltimo = pinta de amarillo la última barra (el día de hoy)
// ============================================================
import { bs } from '@/lib/formato';

export default function GraficoBarras({ datos, resaltarUltimo = false }) {
  const maximo = Math.max(...datos.map((d) => d.valor), 0);
  // Si hay muchas barras, solo se escriben algunas etiquetas para que no se amontonen
  const cadaCuantas = datos.length > 10 ? Math.ceil(datos.length / 8) : 1;

  if (maximo === 0) {
    return (
      <p className="py-10 text-center text-ink-soft">
        Todavía no hay ventas en este período. Cuando registres una, aparecerá aquí.
      </p>
    );
  }

  return (
    <div role="img" aria-label="Gráfico de ventas por día">
      {/* Barras: la línea inferior gruesa es el "suelo" del gráfico */}
      <div className="flex h-44 items-end gap-1.5 border-b-2 border-ink sm:gap-2.5">
        {datos.map((d, i) => {
          const esHoy = resaltarUltimo && i === datos.length - 1;
          return (
            <div
              key={d.etiqueta}
              className="flex h-full min-w-0 flex-1 flex-col justify-end text-center"
              title={`${d.etiqueta}: ${bs(d.valor)}`}
            >
              <span className="mb-1 truncate font-display text-sm font-semibold tabular-nums text-ink-soft">
                {datos.length <= 10 && d.valor > 0 ? Math.round(d.valor) : ''}
              </span>
              <div
                className={`w-full rounded-t-[3px] ${d.valor === 0 ? 'bg-ink/15' : esHoy ? 'bg-cartel' : 'bg-ink'}`}
                style={{ height: d.valor === 0 ? '3px' : `${Math.max((d.valor / maximo) * 100, 4)}%` }}
              />
            </div>
          );
        })}
      </div>
      {/* Etiquetas de los días */}
      <div className="mt-1.5 flex gap-1.5 sm:gap-2.5">
        {datos.map((d, i) => (
          <span key={d.etiqueta} className="min-w-0 flex-1 truncate text-center text-xs tabular-nums text-ink-soft">
            {i % cadaCuantas === 0 ? d.etiqueta : ''}
          </span>
        ))}
      </div>
    </div>
  );
}
