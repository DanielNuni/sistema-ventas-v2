'use client';
// ============================================================
//  /clientes  -  Ver, buscar, crear, editar y eliminar clientes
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

const FORMULARIO_VACIO = { nombre: '', documento: '', telefono: '', email: '' };

export default function PaginaClientes() {
  const esAdmin = useUsuario().rol === 'admin';

  const [clientes, setClientes] = useState([]);
  const [buscar, setBuscar] = useState('');
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');

  const [formulario, setFormulario] = useState(null); // null = cerrado
  const [errorFormulario, setErrorFormulario] = useState('');
  const [guardando, setGuardando] = useState(false);

  const cargarClientes = useCallback(async () => {
    try {
      setError('');
      setClientes(await api(`/api/clientes?buscar=${encodeURIComponent(buscar)}`));
    } catch (e) {
      setError(e.message);
    } finally {
      setCargando(false);
    }
  }, [buscar]);

  useEffect(() => {
    const espera = setTimeout(cargarClientes, 300);
    return () => clearTimeout(espera);
  }, [cargarClientes]);

  function abrirNuevo() {
    setErrorFormulario('');
    setFormulario({ ...FORMULARIO_VACIO });
  }

  function abrirEditar(c) {
    setErrorFormulario('');
    setFormulario({
      id: c.id,
      nombre: c.nombre,
      documento: c.documento || '',
      telefono: c.telefono || '',
      email: c.email || '',
    });
  }

  const cerrarFormulario = useCallback(() => setFormulario(null), []);
  const cambiar = (campo) => (e) => setFormulario({ ...formulario, [campo]: e.target.value });

  async function guardar(evento) {
    evento.preventDefault();
    setErrorFormulario('');
    setGuardando(true);
    try {
      const { id, ...datos } = formulario;
      if (id) {
        await api(`/api/clientes/${id}`, { method: 'PUT', body: datos });
      } else {
        await api('/api/clientes', { method: 'POST', body: datos });
      }
      setFormulario(null);
      await cargarClientes();
    } catch (e) {
      setErrorFormulario(e.message);
    } finally {
      setGuardando(false);
    }
  }

  async function eliminar(cliente) {
    if (!window.confirm(`¿Eliminar al cliente "${cliente.nombre}"?`)) return;
    try {
      await api(`/api/clientes/${cliente.id}`, { method: 'DELETE' });
      await cargarClientes();
    } catch (e) {
      setError(e.message);
    }
  }

  const columnas = [
    { titulo: 'Nombre', render: (c) => <span className="font-medium">{c.nombre}</span> },
    { titulo: 'CI / NIT', render: (c) => c.documento || '—' },
    { titulo: 'Teléfono', render: (c) => c.telefono || '—' },
    { titulo: 'Correo', render: (c) => c.email || '—' },
  ];

  return (
    <>
      <Encabezado titulo="Clientes" subtitulo="Personas y empresas a las que vendes">
        <button onClick={abrirNuevo} className="btn-primario">
          <IconoMas />
          Nuevo cliente
        </button>
      </Encabezado>

      <div className="mb-4">
        <input
          type="search"
          className="input"
          placeholder="Buscar por nombre o CI/NIT…"
          aria-label="Buscar clientes"
          value={buscar}
          onChange={(e) => setBuscar(e.target.value)}
        />
      </div>

      <div className="mb-4">
        <Alerta>{error}</Alerta>
      </div>

      {cargando ? (
        <p className="text-ink-soft">Cargando…</p>
      ) : (
        <Tabla
          filas={clientes}
          columnas={columnas}
          vacio="No se encontraron clientes."
          acciones={(c) => (
            <>
              <button onClick={() => abrirEditar(c)} className="btn-secundario btn-chico">
                Editar
              </button>
              {esAdmin && (
                <button onClick={() => eliminar(c)} className="btn-secundario btn-chico text-sello">
                  Eliminar
                </button>
              )}
            </>
          )}
        />
      )}

      {formulario && (
        <Modal titulo={formulario.id ? 'Editar cliente' : 'Nuevo cliente'} onCerrar={cerrarFormulario}>
          <form onSubmit={guardar} className="space-y-4">
            <Alerta>{errorFormulario}</Alerta>

            <Campo etiqueta="Nombre completo o razón social">
              <input className="input" value={formulario.nombre} onChange={cambiar('nombre')} required />
            </Campo>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Campo etiqueta="CI / NIT">
                <input className="input" value={formulario.documento} onChange={cambiar('documento')} />
              </Campo>
              <Campo etiqueta="Teléfono">
                <input type="tel" className="input" value={formulario.telefono} onChange={cambiar('telefono')} />
              </Campo>
            </div>
            <Campo etiqueta="Correo electrónico">
              <input type="email" className="input" value={formulario.email} onChange={cambiar('email')} />
            </Campo>

            <div className="flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:justify-end">
              <button type="button" onClick={cerrarFormulario} className="btn-secundario">Cancelar</button>
              <button type="submit" className="btn-primario" disabled={guardando}>
                {guardando ? 'Guardando…' : 'Guardar cliente'}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </>
  );
}
