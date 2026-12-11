'use client';
// ============================================================
//  /usuarios  -  Administración de usuarios (solo administrador)
// ============================================================
import { useCallback, useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { useUsuario } from '@/components/UsuarioProvider';
import Encabezado from '@/components/Encabezado';
import Alerta from '@/components/Alerta';
import Tabla from '@/components/Tabla';
import Modal from '@/components/Modal';
import Campo from '@/components/Campo';
import { IconoMas } from '@/components/Iconos';

const FORMULARIO_VACIO = { nombre: '', email: '', password: '', rol: 'vendedor' };

export default function PaginaUsuarios() {
  const yo = useUsuario();

  const [usuarios, setUsuarios] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');

  const [formulario, setFormulario] = useState(null); // null = cerrado; con "id" = editando
  const [errorFormulario, setErrorFormulario] = useState('');
  const [guardando, setGuardando] = useState(false);

  const cargar = useCallback(async () => {
    try {
      setError('');
      setUsuarios(await api('/api/usuarios'));
    } catch (e) {
      setError(e.message);
    } finally {
      setCargando(false);
    }
  }, []);

  useEffect(() => {
    if (yo.rol === 'admin') cargar();
  }, [cargar, yo.rol]);

  // Protección en pantalla (la API también bloquea a quien no es admin)
  if (yo.rol !== 'admin') {
    return (
      <>
        <Encabezado titulo="Usuarios" />
        <Alerta>Solo el administrador puede ver esta sección.</Alerta>
      </>
    );
  }

  function abrirNuevo() {
    setErrorFormulario('');
    setFormulario({ ...FORMULARIO_VACIO });
  }

  function abrirEditar(u) {
    setErrorFormulario('');
    setFormulario({ id: u.id, nombre: u.nombre, email: u.email, rol: u.rol, password: '' });
  }

  const cerrarFormulario = () => setFormulario(null);
  const cambiar = (campo) => (e) => setFormulario({ ...formulario, [campo]: e.target.value });

  async function guardar(evento) {
    evento.preventDefault();
    setErrorFormulario('');
    setGuardando(true);
    try {
      if (formulario.id) {
        // Al editar solo se envían rol y (si se escribió) la nueva contraseña
        const cambios = { rol: formulario.rol };
        if (formulario.password) cambios.password = formulario.password;
        await api(`/api/usuarios/${formulario.id}`, { method: 'PUT', body: cambios });
      } else {
        await api('/api/usuarios', { method: 'POST', body: formulario });
      }
      setFormulario(null);
      await cargar();
    } catch (e) {
      setErrorFormulario(e.message);
    } finally {
      setGuardando(false);
    }
  }

  async function cambiarEstado(usuario) {
    try {
      await api(`/api/usuarios/${usuario.id}`, { method: 'PUT', body: { activo: !usuario.activo } });
      await cargar();
    } catch (e) {
      setError(e.message);
    }
  }

  const columnas = [
    { titulo: 'Nombre', render: (u) => <span className="font-medium">{u.nombre}</span> },
    { titulo: 'Correo', campo: 'email' },
    { titulo: 'Rol', render: (u) => <span className={u.rol === 'admin' ? 'insignia-ambar' : 'insignia-gris'}>{u.rol}</span> },
    { titulo: 'Estado', render: (u) => <span className={u.activo ? 'insignia-verde' : 'insignia-roja'}>{u.activo ? 'Activo' : 'Inactivo'}</span> },
  ];

  return (
    <>
      <Encabezado titulo="Usuarios" subtitulo="Quién puede entrar al sistema">
        <button onClick={abrirNuevo} className="btn-primario">
          <IconoMas />
          Nuevo usuario
        </button>
      </Encabezado>

      <div className="mb-4">
        <Alerta>{error}</Alerta>
      </div>

      {cargando ? (
        <p className="text-ink-soft">Cargando…</p>
      ) : (
        <Tabla
          filas={usuarios}
          columnas={columnas}
          acciones={(u) => (
            <>
              <button onClick={() => abrirEditar(u)} className="btn-secundario btn-chico">Editar</button>
              {u.id !== yo.id && (
                <button onClick={() => cambiarEstado(u)} className="btn-secundario btn-chico">
                  {u.activo ? 'Desactivar' : 'Activar'}
                </button>
              )}
            </>
          )}
        />
      )}

      {formulario && (
        <Modal titulo={formulario.id ? 'Editar usuario' : 'Nuevo usuario'} onCerrar={cerrarFormulario}>
          <form onSubmit={guardar} className="space-y-4">
            <Alerta>{errorFormulario}</Alerta>

            {!formulario.id && (
              <>
                <Campo etiqueta="Nombre">
                  <input className="input" value={formulario.nombre} onChange={cambiar('nombre')} required />
                </Campo>
                <Campo etiqueta="Correo electrónico">
                  <input type="email" className="input" value={formulario.email} onChange={cambiar('email')} required />
                </Campo>
              </>
            )}
            {formulario.id && (
              <p className="text-ink-soft">
                <strong>{formulario.nombre}</strong> · {formulario.email}
              </p>
            )}

            <Campo
              etiqueta={formulario.id ? 'Nueva contraseña' : 'Contraseña'}
              ayuda={formulario.id ? 'Déjala vacía para no cambiarla' : 'Mínimo 6 caracteres'}
            >
              <input
                type="password" className="input" value={formulario.password}
                onChange={cambiar('password')} autoComplete="new-password" required={!formulario.id}
              />
            </Campo>

            <Campo etiqueta="Rol">
              <select
                className="input" value={formulario.rol} onChange={cambiar('rol')}
                disabled={formulario.id === yo.id}
              >
                <option value="vendedor">Vendedor</option>
                <option value="admin">Administrador</option>
              </select>
            </Campo>

            <div className="flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:justify-end">
              <button type="button" onClick={cerrarFormulario} className="btn-secundario">Cancelar</button>
              <button type="submit" className="btn-primario" disabled={guardando}>
                {guardando ? 'Guardando…' : 'Guardar'}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </>
  );
}
