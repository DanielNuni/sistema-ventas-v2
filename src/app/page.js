// La página raíz (/) solo redirige al panel principal.
// Si el usuario no inició sesión, el middleware lo manda a /login.
import { redirect } from 'next/navigation';

export default function Inicio() {
  redirect('/dashboard');
}
