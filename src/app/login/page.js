'use client';
// ============================================================
//  /login  -  Pantalla de inicio de sesión
// ============================================================
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { api } from '@/lib/api';
import Alerta from '@/components/Alerta';
import Campo from '@/components/Campo';
import Marca from '@/components/Marca';

export default function PaginaLogin() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [cargando, setCargando] = useState(false);

  async function iniciarSesion(evento) {
    evento.preventDefault(); // evita que el formulario recargue la página
    setError('');
    setCargando(true);
    try {
      await api('/api/auth/login', { method: 'POST', body: { email, password } });
      router.push('/dashboard');
      router.refresh();
    } catch (e) {
      setError(e.message);
      setCargando(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center px-4 py-10">
      <div className="w-full max-w-sm">
        <div className="mb-7 flex items-center gap-3.5">
          <Marca tamano={52} conFondo />
          <div>
            <h1 className="font-display text-4xl font-bold leading-none">Sistema de Ventas</h1>
            <p className="mt-1.5 text-ink-soft">Ingresa con tu cuenta para vender.</p>
          </div>
        </div>

        <form onSubmit={iniciarSesion} className="hoja space-y-4">
          <Alerta>{error}</Alerta>

          <Campo etiqueta="Correo electrónico">
            <input
              type="email"
              className="input"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="username"
              required
            />
          </Campo>

          <Campo etiqueta="Contraseña">
            <input
              type="password"
              className="input"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="current-password"
              required
            />
          </Campo>

          <button type="submit" className="btn-primario w-full" disabled={cargando}>
            {cargando ? 'Ingresando…' : 'Ingresar'}
          </button>
        </form>

        {/* Ayuda para la demostración: borrar este bloque en un sistema real */}
        <div className="mt-4 rounded-md border border-dashed border-ink/40 p-3.5 text-sm text-ink-soft">
          <p className="font-semibold text-ink">Cuentas de prueba</p>
          <p className="mt-1">Administrador: admin@ventas.com, contraseña admin123</p>
          <p>Vendedor: vendedor@ventas.com, contraseña vendedor123</p>
        </div>
      </div>
    </main>
  );
}
