// Logo del sistema: un cartelito de precio amarillo con su agujero.
//   <Marca />                    -> solo el cartelito (para la barra oscura)
//   <Marca conFondo tamano={44}/> -> dentro de un cuadrado azul (para el login)
export default function Marca({ tamano = 28, conFondo = false }) {
  return (
    <svg width={tamano} height={tamano} viewBox="0 0 32 32" aria-hidden="true" className="shrink-0">
      {conFondo && <rect width="32" height="32" rx="7" fill="#16233B" />}
      <path d="M6.5 16 13 8.5h13v15H13Z" fill="#F5C518" />
      <circle cx="13.2" cy="16" r="2" fill="#16233B" />
    </svg>
  );
}
