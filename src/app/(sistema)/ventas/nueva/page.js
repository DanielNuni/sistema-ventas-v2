'use client';
// ============================================================
//  /ventas/nueva  -  PUNTO DE VENTA
//
//  Flujo:  1) tocar productos para agregarlos a la boleta
//          2) ajustar cantidades, y elegir cliente, método de pago y descuento
//          3) "Confirmar venta" -> se guarda y se muestra la boleta final
//
//  Computadora: productos a la izquierda, boleta y cobro a la derecha.
//  Celular:     productos arriba, boleta y cobro abajo (con una barra para saltar a ellos).
// ============================================================
import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { api } from '@/lib/api';
import { bs, NOMBRE_METODO } from '@/lib/formato';
import { useEntrada } from '@/lib/useEntrada';
import Encabezado from '@/components/Encabezado';
import Alerta from '@/components/Alerta';
import Campo from '@/components/Campo';
import { IconoCerrar } from '@/components/Iconos';

// ---------- Una línea de la boleta ----------
// Aparece con un suave fundido de opacidad (150 ms): confirma que el toque se registró.
function LineaBoleta({ linea, onCantidad, onQuitar }) {
  const entro = useEntrada();

  return (
    <li className={`py-3 transition-opacity duration-150 ease-salida ${entro ? 'opacity-100' : 'opacity-0'}`}>
      <div className="flex items-baseline gap-2">
        <span className="font-medium leading-snug">{linea.nombre}</span>
        <span className="puntos" />
        <span className="font-display text-xl font-semibold tabular-nums">{bs(linea.precio * linea.cantidad)}</span>
      </div>

      <div className="mt-1.5 flex items-center justify-between gap-2">
        <div className="flex items-center gap-1">
          <button
            onClick={() => onCantidad(linea.id, linea.cantidad - 1)}
            disabled={linea.cantidad <= 1}
            aria-label={`Restar una unidad de ${linea.nombre}`}
            className="btn-secundario !min-h-10 !w-10 !px-0 text-lg"
          >
            −
          </button>
          <input
            type="number"
            inputMode="numeric"
            min="1"
            max={linea.stock}
            aria-label={`Cantidad de ${linea.nombre}`}
            className="input !min-h-10 !w-14 !px-1 text-center font-semibold tabular-nums"
            value={linea.cantidad}
            onChange={(e) => onCantidad(linea.id, e.target.value)}
          />
          <button
            onClick={() => onCantidad(linea.id, linea.cantidad + 1)}
            disabled={linea.cantidad >= linea.stock}
            aria-label={`Sumar una unidad de ${linea.nombre}`}
            className="btn-secundario !min-h-10 !w-10 !px-0 text-lg"
          >
            +
          </button>
          <span className="ml-2 text-sm tabular-nums text-ink-soft">{bs(linea.precio)} c/u</span>
        </div>

        <button
          onClick={() => onQuitar(linea.id)}
          aria-label={`Quitar ${linea.nombre}`}
          className="-mr-2 flex h-10 w-10 shrink-0 items-center justify-center rounded-md text-ink-soft transition-colors duration-150 hover:bg-sello/10 hover:text-sello"
        >
          <IconoCerrar width={18} height={18} />
        </button>
      </div>
    </li>
  );
}

export default function PaginaNuevaVenta() {
  const router = useRouter();

  // Datos que vienen de la base
  const [productos, setProductos] = useState([]);
  const [clientes, setClientes] = useState([]);
  const [buscar, setBuscar] = useState('');

  // Estado de la venta en curso
  const [carrito, setCarrito] = useState([]); // [{ id, nombre, precio, stock, cantidad }]
  const [clienteId, setClienteId] = useState('');
  const [metodoPago, setMetodoPago] = useState('efectivo');
  const [descuento, setDescuento] = useState('');
  const [recibido, setRecibido] = useState(''); // dinero que entrega el cliente (solo efectivo)

  const [error, setError] = useState('');
  const [guardando, setGuardando] = useState(false);

  // Cargar productos y clientes al abrir la pantalla
  useEffect(() => {
    Promise.all([api('/api/productos'), api('/api/clientes')])
      .then(([p, c]) => {
        setProductos(p);
        setClientes(c);
      })
      .catch((e) => setError(e.message));
  }, []);

  // ---------- Cálculos ----------
  const subtotal = carrito.reduce((suma, l) => suma + l.precio * l.cantidad, 0);
  const valorDescuento = Math.min(Number(descuento) || 0, subtotal);
  const total = Math.round((subtotal - valorDescuento) * 100) / 100;
  const cantidadItems = carrito.reduce((suma, l) => suma + l.cantidad, 0);
  const cambio = Number(recibido) - total;

  // Productos que coinciden con lo escrito en el buscador
  const productosFiltrados = useMemo(() => {
    const texto = buscar.trim().toLowerCase();
    if (!texto) return productos;
    return productos.filter(
      (p) => p.nombre.toLowerCase().includes(texto) || p.codigo.toLowerCase().includes(texto)
    );
  }, [productos, buscar]);

  // ---------- Acciones del carrito ----------
  function agregar(producto) {
    setError('');
    const existente = carrito.find((l) => l.id === producto.id);
    if (existente) {
      if (existente.cantidad >= producto.stock) return; // no superar el stock
      cambiarCantidad(producto.id, existente.cantidad + 1);
    } else {
      setCarrito([
        ...carrito,
        { id: producto.id, nombre: producto.nombre, precio: producto.precio, stock: producto.stock, cantidad: 1 },
      ]);
    }
  }

  function cambiarCantidad(id, nueva) {
    setCarrito(
      carrito.map((l) => {
        if (l.id !== id) return l;
        const cantidad = Math.max(1, Math.min(Number(nueva) || 1, l.stock)); // entre 1 y el stock
        return { ...l, cantidad };
      })
    );
  }

  function quitar(id) {
    setCarrito(carrito.filter((l) => l.id !== id));
  }

  // ---------- Confirmar la venta ----------
  async function confirmar() {
    setError('');
    setGuardando(true);
    try {
      const respuesta = await api('/api/ventas', {
        method: 'POST',
        body: {
          cliente_id: clienteId || null,
          metodo_pago: metodoPago,
          descuento: valorDescuento,
          items: carrito.map((l) => ({ producto_id: l.id, cantidad: l.cantidad })),
        },
      });
      router.push(`/ventas/${respuesta.id}`); // ir a la boleta
    } catch (e) {
      setError(e.message);
      setGuardando(false);
    }
  }

  return (
    <>
      <Encabezado titulo="Nueva venta" subtitulo="Toca un producto para agregarlo a la boleta." />

      <div className="pb-24 lg:grid lg:grid-cols-5 lg:items-start lg:gap-5 lg:pb-0">
        {/* ================= PRODUCTOS ================= */}
        <section className="lg:col-span-3" aria-label="Productos">
          <input
            type="search"
            className="input mb-3"
            placeholder="Buscar por nombre o código…"
            aria-label="Buscar producto"
            value={buscar}
            onChange={(e) => setBuscar(e.target.value)}
          />

          {productosFiltrados.length === 0 ? (
            <div className="hoja text-center text-ink-soft">
              {productos.length === 0 ? 'Cargando productos…' : 'No hay productos con ese nombre. Prueba con otra palabra.'}
            </div>
          ) : (
            <ul className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
              {productosFiltrados.map((p) => {
                const enCarrito = carrito.find((l) => l.id === p.id)?.cantidad || 0;
                const agotado = p.stock === 0;
                const limite = enCarrito >= p.stock;
                const bajo = !agotado && p.stock <= p.stock_minimo;
                return (
                  <li key={p.id}>
                    <button
                      onClick={() => agregar(p)}
                      disabled={agotado || limite}
                      className={`relative flex h-full min-h-28 w-full flex-col justify-between rounded-md border bg-papel p-3 text-left transition-[transform,border-color] duration-150 ease-salida active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-50 disabled:active:scale-100 ${
                        enCarrito > 0 ? 'border-ink border-l-[6px] border-l-cartel' : 'border-ink/20 hover:border-ink'
                      }`}
                    >
                      {enCarrito > 0 && (
                        <span className="absolute right-2 top-2 rounded-[3px] bg-cartel px-1.5 font-display text-lg font-bold leading-snug tabular-nums">
                          ×{enCarrito}
                        </span>
                      )}
                      <span className={`font-medium leading-snug ${enCarrito > 0 ? 'pr-9' : ''}`}>{p.nombre}</span>
                      <span className="mt-3 flex items-end justify-between gap-2">
                        <span className="font-display text-[28px] font-bold leading-none tabular-nums">
                          <span className="mr-1 text-sm font-semibold text-ink-soft">Bs</span>
                          {p.precio.toFixed(2)}
                        </span>
                        {agotado ? (
                          <span className="insignia-roja">Agotado</span>
                        ) : bajo ? (
                          <span className="insignia-ambar">Quedan {p.stock}</span>
                        ) : (
                          <span className="text-sm tabular-nums text-ink-soft">Stock {p.stock}</span>
                        )}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        {/* ================= BOLETA Y COBRO ================= */}
        <div
          id="carrito"
          className="mt-8 scroll-mt-20 space-y-6 lg:sticky lg:top-[4.5rem] lg:col-span-2 lg:mt-0 lg:max-h-[calc(100vh-5.5rem)] lg:overflow-y-auto lg:p-1"
        >
          {/* La boleta: papel blanco con borde dentado */}
          <section className="ticket px-4 pb-5 pt-4 sm:px-5" aria-label="Boleta de la venta">
            <header className="flex items-baseline justify-between border-b-2 border-dashed border-ink/30 pb-3">
              <h2 className="font-display text-3xl font-bold leading-none">Boleta</h2>
              <span className="text-sm tabular-nums text-ink-soft">
                {cantidadItems === 1 ? '1 artículo' : `${cantidadItems} artículos`}
              </span>
            </header>

            {carrito.length === 0 ? (
              <p className="py-8 text-center text-ink-soft">
                Todavía no hay productos. Toca uno de la lista para empezar.
              </p>
            ) : (
              <ul className="divide-y divide-ink/10">
                {carrito.map((l) => (
                  <LineaBoleta key={l.id} linea={l} onCantidad={cambiarCantidad} onQuitar={quitar} />
                ))}
              </ul>
            )}

            <dl className="mt-1 space-y-1 border-t-2 border-dashed border-ink/30 pt-3">
              <div className="flex items-baseline gap-2 text-ink-soft">
                <dt>Subtotal</dt>
                <span className="puntos" />
                <dd className="tabular-nums">{bs(subtotal)}</dd>
              </div>
              {valorDescuento > 0 && (
                <div className="flex items-baseline gap-2 text-ink-soft">
                  <dt>Descuento</dt>
                  <span className="puntos" />
                  <dd className="tabular-nums">− {bs(valorDescuento)}</dd>
                </div>
              )}
              <div className="flex items-baseline gap-2 pt-1">
                <dt className="font-display text-2xl font-bold">Total</dt>
                <span className="puntos" />
                <dd className="font-display text-4xl font-bold tabular-nums">{bs(total)}</dd>
              </div>
            </dl>
          </section>

          {/* Cobro: cliente, método de pago, descuento y confirmación */}
          <section className="hoja space-y-4" aria-label="Cobro">
            <h2 className="titulo-seccion">Cobro</h2>

            <Campo etiqueta="Cliente">
              <select className="input" value={clienteId} onChange={(e) => setClienteId(e.target.value)}>
                <option value="">Consumidor final</option>
                {clientes.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.nombre}
                    {c.documento ? ` (${c.documento})` : ''}
                  </option>
                ))}
              </select>
            </Campo>

            <div>
              <span className="etiqueta">Método de pago</span>
              <div className="grid grid-cols-2 gap-2">
                {Object.entries(NOMBRE_METODO).map(([valor, nombre]) => (
                  <button
                    key={valor}
                    type="button"
                    onClick={() => setMetodoPago(valor)}
                    aria-pressed={metodoPago === valor}
                    className={`btn border ${
                      metodoPago === valor
                        ? 'border-ink bg-ink text-papel'
                        : 'border-ink/30 bg-papel text-ink hover:border-ink/60 hover:bg-white'
                    }`}
                  >
                    {nombre}
                  </button>
                ))}
              </div>
            </div>

            <Campo etiqueta="Descuento (Bs)">
              <input
                type="number"
                step="0.01"
                min="0"
                inputMode="decimal"
                className="input"
                placeholder="0.00"
                value={descuento}
                onChange={(e) => setDescuento(e.target.value)}
              />
            </Campo>

            {/* Calculadora de cambio (solo efectivo) */}
            {metodoPago === 'efectivo' && carrito.length > 0 && (
              <div className="rounded-md bg-meson/70 p-3">
                <Campo etiqueta="El cliente paga con (Bs)">
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    inputMode="decimal"
                    className="input"
                    value={recibido}
                    onChange={(e) => setRecibido(e.target.value)}
                  />
                </Campo>
                {Number(recibido) > 0 && (
                  <p className={`mt-2 font-display text-2xl font-bold tabular-nums ${cambio >= 0 ? 'text-caja' : 'text-sello'}`}>
                    {cambio >= 0 ? `Cambio: ${bs(cambio)}` : `Faltan ${bs(-cambio)}`}
                  </p>
                )}
              </div>
            )}

            <Alerta>{error}</Alerta>

            <button
              onClick={confirmar}
              disabled={carrito.length === 0 || guardando}
              className="btn-primario w-full !min-h-14 text-lg"
            >
              {guardando ? 'Guardando…' : `Confirmar venta, ${bs(total)}`}
            </button>
          </section>
        </div>
      </div>

      {/* Barra fija inferior (solo celular): total y acceso rápido al cobro */}
      {carrito.length > 0 && (
        <a
          href="#carrito"
          className="fixed inset-x-0 bottom-0 z-30 flex items-center justify-between gap-3 border-t-4 border-cartel bg-ink px-4 py-3 text-papel lg:hidden"
        >
          <span className="text-sm text-papel/80">
            {cantidadItems === 1 ? '1 artículo' : `${cantidadItems} artículos`}
          </span>
          <span className="flex items-baseline gap-3">
            <span className="font-display text-3xl font-bold tabular-nums text-cartel">{bs(total)}</span>
            <span className="font-semibold">Ir a cobrar</span>
          </span>
        </a>
      )}
    </>
  );
}
