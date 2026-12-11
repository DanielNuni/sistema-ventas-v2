// Título de cada pantalla, con espacio a la derecha para botones de acción.
//   <Encabezado titulo="Productos" subtitulo="..."> <button>Nuevo</button> </Encabezado>
export default function Encabezado({ titulo, subtitulo, children }) {
  return (
    <div className="mb-5 flex flex-wrap items-end justify-between gap-3 print:hidden">
      <div>
        <h1 className="font-display text-4xl font-bold leading-none sm:text-5xl">{titulo}</h1>
        {subtitulo && <p className="mt-1.5 text-ink-soft">{subtitulo}</p>}
      </div>
      {children && <div className="flex flex-wrap gap-2">{children}</div>}
    </div>
  );
}
