// Un campo de formulario con su etiqueta visible (la etiqueta envuelve al campo,
// así al tocar el texto el cursor entra en el campo).
//   <Campo etiqueta="Nombre"> <input className="input" ... /> </Campo>
export default function Campo({ etiqueta, ayuda, children }) {
  return (
    <label className="block">
      <span className="etiqueta">{etiqueta}</span>
      {children}
      {ayuda && <span className="mt-1 block text-sm text-ink-soft">{ayuda}</span>}
    </label>
  );
}
