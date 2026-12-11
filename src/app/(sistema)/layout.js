// ============================================================
//  Diseño de todas las pantallas que requieren iniciar sesión
//  (la carpeta "(sistema)" con paréntesis solo agrupa: no aparece en la dirección web).
//  Aquí se lee la sesión una vez y se muestra la barra de navegación.
// ============================================================
import { redirect } from 'next/navigation';
import { obtenerSesion } from '@/lib/api-servidor';
import Navbar from '@/components/Navbar';
import { UsuarioProvider } from '@/components/UsuarioProvider';

export const dynamic = 'force-dynamic';

export default async function LayoutSistema({ children }) {
  const sesion = await obtenerSesion();
  if (!sesion) redirect('/login');

  const usuario = { id: sesion.id, nombre: sesion.nombre, rol: sesion.rol };

  return (
    <UsuarioProvider usuario={usuario}>
      <Navbar usuario={usuario} />
      <main className="mx-auto w-full max-w-6xl px-4 py-5 sm:py-6">{children}</main>
    </UsuarioProvider>
  );
}
