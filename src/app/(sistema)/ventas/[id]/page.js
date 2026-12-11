'use client';
// ============================================================
//  /ventas/12  -  Boleta de una venta, con opción de imprimir y anular
//  Es la misma "boleta dentada" del punto de venta, ya definitiva.
// ============================================================
import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { api } from '@/lib/api';
import { bs, fechaHora, NOMBRE_METODO } from '@/lib/formato';
import { useUsuario } from '@/components/UsuarioProvider';
import Encabezado from '@/components/Encabezado';
import Alerta from '@/components/Alerta';
import Marca from '@/components/Marca';
import { IconoFlechaIzquierda, IconoMas } from '@/components/Iconos';

// Una fila "etiqueta .......... valor"
function Fila({ etiqueta, children }) {
  return (
    <div className="flex items-baseline gap-2">
      <dt className="text-ink-soft">{etiqueta}</dt>
      <span className="puntos" />
      <dd className="text-right font-medium">{children}</dd>
    </div>
  );
}

export default function PaginaDetalleVenta() {
  const { id } = useParams(); // el "12" de la dirección /ventas/12
  const esAdmin = useUsuario().rol === 'admin';

  const [datos, setDatos] = useState(null); // { venta, items }
  const [error, setError] = useState('');
  const [anulando, setAnulando] = useState(false);

  const cargar = useCallback(async () => {
    try {
      setDatos(await api(`/api/ventas/${id}`));
    } catch (e) {
      setError(e.message);
    }
  }, [id]);

  useEffect(() => {
    cargar();
  }, [cargar]);

  async function anular() {
    if (!window.confirm(`¿Anular la venta #${id}? Los productos volverán al inventario.`)) return;
    setAnulando(true);
    setError('');
    try {
      await api(`/api/ventas/${id}/anular`, { method: 'POST' });
      await cargar();
    } catch (e) {
      setError(e.message);
    } finally {
      setAnulando(false);
    }
  }

  if (error && !datos) {
    return (
      <>
        <Encabezado titulo="Venta" />
        <Alerta>{error}</Alerta>
        <Link href="/ventas" className="btn-secundario mt-4">
          <IconoFlechaIzquierda width={18} height={18} />
          Volver a ventas
        </Link>
      </>
    );
  }
  if (!datos) return <p className="text-ink-soft">Cargando…</p>;

  const { venta, items } = datos;
  const anulada = venta.estado === 'anulada';

  return (
    <>
      <Encabezado titulo={`Venta #${venta.id}`} subtitulo={anulada ? 'Esta venta fue anulada.' : 'Venta registrada.'}>
        <button onClick={() => window.print()} className="btn-secundario">
          Imprimir
        </button>
        {esAdmin && !anulada && (
          <button onClick={anular} disabled={anulando} className="btn-secundario text-sello">
            {anulando ? 'Anulando…' : 'Anular venta'}
          </button>
        )}
        <Link href="/ventas/nueva" className="btn-primario">
          <IconoMas />
          Nueva venta
        </Link>
      </Encabezado>

      <div className="mb-4 print:hidden">
        <Alerta>{error}</Alerta>
      </div>

      {/* ---------- La boleta ---------- */}
      <article className="ticket mx-auto mb-10 w-full max-w-md px-5 pb-6 pt-5 sm:px-6">
        {anulada && <div className="sello-anulada">ANULADA</div>}

        <header className="flex items-center gap-2.5 border-b-2 border-dashed border-ink/30 pb-4">
          <Marca tamano={32} conFondo />
          <div>
            <p className="font-display text-2xl font-bold leading-none">Sistema de Ventas</p>
            <p className="mt-1 text-sm text-ink-soft">Comprobante de venta N.° {venta.id}</p>
          </div>
        </header>

        <dl className="space-y-1.5 border-b-2 border-dashed border-ink/30 py-4 text-[15px]">
          <Fila etiqueta="Fecha">{fechaHora(venta.fecha)}</Fila>
          <Fila etiqueta="Cliente">
            {venta.cliente}
            {venta.cliente_documento ? ` (${venta.cliente_documento})` : ''}
          </Fila>
          <Fila etiqueta="Vendedor">{venta.vendedor}</Fila>
          <Fila etiqueta="Pago">{NOMBRE_METODO[venta.metodo_pago]}</Fila>
        </dl>

        <ul className="divide-y divide-ink/10 border-b-2 border-dashed border-ink/30">
          {items.map((i) => (
            <li key={i.id} className="py-2.5">
              <div className="flex items-baseline gap-2">
                <span className="font-medium leading-snug">{i.nombre}</span>
                <span className="puntos" />
                <span className="font-display text-xl font-semibold tabular-nums">{bs(i.subtotal)}</span>
              </div>
              <p className="text-sm tabular-nums text-ink-soft">
                {i.cantidad} × {bs(i.precio_unitario)}
              </p>
            </li>
          ))}
        </ul>

        <dl className="space-y-1 pt-3">
          {venta.descuento > 0 && (
            <>
              <div className="flex items-baseline gap-2 text-ink-soft">
                <dt>Subtotal</dt>
                <span className="puntos" />
                <dd className="tabular-nums">{bs(venta.subtotal)}</dd>
              </div>
              <div className="flex items-baseline gap-2 text-ink-soft">
                <dt>Descuento</dt>
                <span className="puntos" />
                <dd className="tabular-nums">− {bs(venta.descuento)}</dd>
              </div>
            </>
          )}
          <div className="flex items-baseline gap-2 pt-1">
            <dt className="font-display text-2xl font-bold">Total</dt>
            <span className="puntos" />
            <dd className={`font-display text-4xl font-bold tabular-nums ${anulada ? 'text-ink-soft line-through' : ''}`}>
              {bs(venta.total)}
            </dd>
          </div>
        </dl>

        <p className="mt-5 text-center text-sm text-ink-soft">Gracias por su compra.</p>
      </article>

      <div className="print:hidden">
        <Link href="/ventas" className="btn-secundario">
          <IconoFlechaIzquierda width={18} height={18} />
          Volver al historial
        </Link>
      </div>
    </>
  );
}
