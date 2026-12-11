// ============================================================
//  Tabla  -  Listado estilo "libro de cuentas" que se adapta a la pantalla
//    Computadora: tabla con encabezado subrayado en tinta y filas con línea fina.
//    Celular:     una ficha por fila; la columna "principal" es el título de la ficha.
//
//  Uso:
//    <Tabla
//      filas={productos}
//      columnas={[
//        { titulo: 'Producto', campo: 'nombre', principal: true },
//        { titulo: 'Precio', render: (p) => bs(p.precio), alinear: 'derecha' },
//      ]}
//      acciones={(p) => <button>Editar</button>}
//    />
//  "principal" es opcional: si no se indica, la primera columna es la principal.
// ============================================================
export default function Tabla({ columnas, filas, acciones, vacio = 'No hay datos para mostrar' }) {
  if (filas.length === 0) {
    return <div className="hoja text-center text-ink-soft">{vacio}</div>;
  }

  const valor = (columna, fila) => (columna.render ? columna.render(fila) : fila[columna.campo]);
  const derecha = (columna) => (columna.alinear === 'derecha' ? 'text-right' : '');

  // Columna que sirve de título en la vista de celular
  const principal = columnas.find((c) => c.principal) || columnas[0];
  const resto = columnas.filter((c) => c !== principal);

  return (
    <>
      {/* Vista computadora */}
      <div className="hidden overflow-x-auto rounded-md border border-ink/20 bg-papel md:block">
        <table className="w-full text-left text-[15px]">
          <thead>
            <tr className="border-b-2 border-ink text-sm text-ink-soft">
              {columnas.map((c) => (
                <th key={c.titulo} className={`px-4 py-2.5 font-semibold ${derecha(c)}`}>
                  {c.titulo}
                </th>
              ))}
              {acciones && (
                <th className="px-4 py-2.5">
                  <span className="sr-only">Acciones</span>
                </th>
              )}
            </tr>
          </thead>
          <tbody className="divide-y divide-ink/10">
            {filas.map((fila, i) => (
              <tr key={fila.id ?? i} className="hover:bg-meson/50">
                {columnas.map((c) => (
                  <td key={c.titulo} className={`px-4 py-3 tabular-nums ${derecha(c)}`}>
                    {valor(c, fila)}
                  </td>
                ))}
                {acciones && (
                  <td className="px-4 py-2.5">
                    <div className="flex justify-end gap-2">{acciones(fila)}</div>
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Vista celular */}
      <ul className="space-y-2.5 md:hidden">
        {filas.map((fila, i) => (
          <li key={fila.id ?? i} className="rounded-md border border-ink/20 bg-papel p-4">
            <p className="font-display text-xl font-semibold leading-tight">{valor(principal, fila)}</p>
            <dl className="mt-2.5 grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
              {resto.map((c) => (
                <div key={c.titulo} className="min-w-0">
                  <dt className="text-ink-soft">{c.titulo}</dt>
                  <dd className="font-medium tabular-nums">{valor(c, fila)}</dd>
                </div>
              ))}
            </dl>
            {acciones && (
              <div className="mt-3.5 flex gap-2 border-t border-ink/10 pt-3 [&>*]:flex-1">{acciones(fila)}</div>
            )}
          </li>
        ))}
      </ul>
    </>
  );
}
