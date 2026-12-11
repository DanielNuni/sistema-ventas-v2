'use client';
// ============================================================
//  /productos  -  Inventario: ver, buscar, crear, editar y eliminar productos
//  Solo el administrador puede modificar; el vendedor solo consulta.
// ============================================================
import { useCallback, useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { bs } from '@/lib/formato';
import { useUsuario } from '@/components/UsuarioProvider';
import Encabezado from '@/components/Encabezado';
import Alerta from '@/components/Alerta';
import Tabla from '@/components/Tabla';
import Modal from '@/components/Modal';
import Campo from '@/components/Campo';
import { IconoMas } from '@/components/Iconos';

// Valores iniciales del formulario de "Nuevo producto"
const FORMULARIO_VACIO = { codigo: '', nombre: '', precio: '', stock: '', stock_minimo: '5', categoria_id: '' };

export default function PaginaProductos() {
  const esAdmin = useUsuario().rol === 'admin';

  const [productos, setProductos] = useState([]);
  const [categorias, setCategorias] = useState([]);
  const [buscar, setBuscar] = useState('');
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');

  // Formulario: null = cerrado. { id?: número, ...campos } = abierto
  const [formulario, setFormulario] = useState(null);
  const [errorFormulario, setErrorFormulario] = useState('');
  const [guardando, setGuardando] = useState(false);

  // Mini formulario para crear una categoría desde el mismo modal
  const [nuevaCategoria, setNuevaCategoria] = useState(null); // null = oculto, texto = visible

  // ---------- Cargar datos ----------
  const cargarProductos = useCallback(async () => {
    try {
      setError('');
      setProductos(await api(`/api/productos?buscar=${encodeURIComponent(buscar)}`));
    } catch (e) {
      setError(e.message);
    } finally {
      setCargando(false);
    }
  }, [buscar]);

  // Espera 300 ms después de escribir en el buscador antes de consultar (evita consultas de más)
  useEffect(() => {
    const espera = setTimeout(cargarProductos, 300);
    return () => clearTimeout(espera);
  }, [cargarProductos]);

  useEffect(() => {
    api('/api/categorias').then(setCategorias).catch((e) => setError(e.message));
  }, []);

  // ---------- Abrir / cerrar formulario ----------
  function abrirNuevo() {
    setErrorFormulario('');
    setNuevaCategoria(null);
    setFormulario({ ...FORMULARIO_VACIO });
  }

  function abrirEditar(producto) {
    setErrorFormulario('');
    setNuevaCategoria(null);
    setFormulario({
      id: producto.id,
      codigo: producto.codigo,
      nombre: producto.nombre,
      precio: String(producto.precio),
      stock: String(producto.stock),
      stock_minimo: String(producto.stock_minimo),
      categoria_id: producto.categoria_id ? String(producto.categoria_id) : '',
    });
  }

  const cerrarFormulario = useCallback(() => setFormulario(null), []);

  // Actualiza un solo campo del formulario
  const cambiar = (campo) => (e) => setFormulario({ ...formulario, [campo]: e.target.value });

  // ---------- Guardar ----------
  async function guardar(evento) {
    evento.preventDefault();
    setErrorFormulario('');
    setGuardando(true);
    try {
      const { id, ...datos } = formulario;
      if (id) {
        await api(`/api/productos/${id}`, { method: 'PUT', body: datos });
      } else {
        await api('/api/productos', { method: 'POST', body: datos });
      }
      setFormulario(null);
      await cargarProductos();
    } catch (e) {
      setErrorFormulario(e.message);
    } finally {
      setGuardando(false);
    }
  }

  async function agregarCategoria() {
    if (!nuevaCategoria?.trim()) return;
    try {
      const creada = await api('/api/categorias', { method: 'POST', body: { nombre: nuevaCategoria } });
      setCategorias([...categorias, creada].sort((a, b) => a.nombre.localeCompare(b.nombre)));
      setFormulario({ ...formulario, categoria_id: String(creada.id) });
      setNuevaCategoria(null);
    } catch (e) {
      setErrorFormulario(e.message);
    }
  }

  // ---------- Eliminar ----------
  async function eliminar(producto) {
    if (!window.confirm(`¿Eliminar el producto "${producto.nombre}"?`)) return;
    try {
      await api(`/api/productos/${producto.id}`, { method: 'DELETE' });
      await cargarProductos();
    } catch (e) {
      setError(e.message);
    }
  }

  // ---------- Columnas de la tabla ----------
  const columnas = [
    { titulo: 'Código', campo: 'codigo' },
    { titulo: 'Producto', principal: true, render: (p) => <span className="font-medium">{p.nombre}</span> },
    { titulo: 'Categoría', render: (p) => p.categoria || '—' },
    { titulo: 'Precio', alinear: 'derecha', render: (p) => bs(p.precio) },
    {
      titulo: 'Stock',
      alinear: 'derecha',
      // Solo se marca lo que necesita atención: agotado (rojo) y stock bajo (resaltador)
      render: (p) =>
        p.stock === 0 ? (
          <span className="insignia-roja">Agotado</span>
        ) : p.stock <= p.stock_minimo ? (
          <span className="insignia-ambar">{p.stock}</span>
        ) : (
          p.stock
        ),
    },
  ];

  return (
    <>
      <Encabezado titulo="Productos" subtitulo="Inventario y precios">
        {esAdmin && (
          <button onClick={abrirNuevo} className="btn-primario">
            <IconoMas />
            Nuevo producto
          </button>
        )}
      </Encabezado>

      <div className="mb-4">
        <input
          type="search"
          className="input"
          placeholder="Buscar por nombre o código…"
          aria-label="Buscar productos"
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
          filas={productos}
          columnas={columnas}
          vacio="No se encontraron productos."
          acciones={
            esAdmin &&
            ((p) => (
              <>
                <button onClick={() => abrirEditar(p)} className="btn-secundario btn-chico">
                  Editar
                </button>
                <button onClick={() => eliminar(p)} className="btn-secundario btn-chico text-sello">
                  Eliminar
                </button>
              </>
            ))
          }
        />
      )}

      {/* ---------- Ventana del formulario ---------- */}
      {formulario && (
        <Modal titulo={formulario.id ? 'Editar producto' : 'Nuevo producto'} onCerrar={cerrarFormulario}>
          <form onSubmit={guardar} className="space-y-4">
            <Alerta>{errorFormulario}</Alerta>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Campo etiqueta="Código">
                <input className="input" value={formulario.codigo} onChange={cambiar('codigo')} required />
              </Campo>
              <Campo etiqueta="Nombre">
                <input className="input" value={formulario.nombre} onChange={cambiar('nombre')} required />
              </Campo>
              <Campo etiqueta="Precio (Bs)">
                <input
                  type="number" step="0.01" min="0" inputMode="decimal" className="input"
                  value={formulario.precio} onChange={cambiar('precio')} required
                />
              </Campo>
              <Campo etiqueta="Stock actual">
                <input
                  type="number" step="1" min="0" inputMode="numeric" className="input"
                  value={formulario.stock} onChange={cambiar('stock')} required
                />
              </Campo>
              <Campo etiqueta="Stock mínimo" ayuda="Se avisa cuando queda esta cantidad o menos">
                <input
                  type="number" step="1" min="0" inputMode="numeric" className="input"
                  value={formulario.stock_minimo} onChange={cambiar('stock_minimo')} required
                />
              </Campo>
              <div>
                <Campo etiqueta="Categoría">
                  <select className="input" value={formulario.categoria_id} onChange={cambiar('categoria_id')}>
                    <option value="">Sin categoría</option>
                    {categorias.map((c) => (
                      <option key={c.id} value={c.id}>{c.nombre}</option>
                    ))}
                  </select>
                </Campo>
                {nuevaCategoria === null ? (
                  <button type="button" onClick={() => setNuevaCategoria('')} className="mt-1.5 text-sm font-medium underline underline-offset-2">
                    Crear categoría nueva
                  </button>
                ) : (
                  <div className="mt-2 flex gap-2">
                    <input
                      className="input" placeholder="Nombre de la categoría" aria-label="Nombre de la nueva categoría"
                      value={nuevaCategoria} onChange={(e) => setNuevaCategoria(e.target.value)}
                    />
                    <button type="button" onClick={agregarCategoria} className="btn-secundario">Agregar</button>
                  </div>
                )}
              </div>
            </div>

            <div className="flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:justify-end">
              <button type="button" onClick={cerrarFormulario} className="btn-secundario">Cancelar</button>
              <button type="submit" className="btn-primario" disabled={guardando}>
                {guardando ? 'Guardando…' : 'Guardar producto'}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </>
  );
}
