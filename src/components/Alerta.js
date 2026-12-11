// Mensaje de error o de éxito. Si no hay texto, no muestra nada.
//   <Alerta>{error}</Alerta>
//   <Alerta tipo="exito">Guardado correctamente</Alerta>
// Barra lateral gruesa de color (rojo sello / verde caja) + texto en tinta: se lee bien.
export default function Alerta({ tipo = 'error', children }) {
  if (!children) return null;

  const estilos = tipo === 'exito' ? 'border-caja bg-caja/10' : 'border-sello bg-sello/10';

  return (
    <div role="alert" className={`rounded-r-md border-l-4 px-3.5 py-2.5 text-[15px] font-medium text-ink ${estilos}`}>
      {children}
    </div>
  );
}
