'use client';
// ============================================================
//  /dashboard  -  Pantalla de inicio: resumen del negocio
//  Arriba, el "visor de caja": el total vendido hoy, grande, como en una caja registradora.
// ============================================================
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { api } from '@/lib/api';
import { bs, diaCorto } from '@/lib/formato';
import { useUsuario } from '@/components/UsuarioProvider';
import Alerta from '@/components/Alerta';
import DatoResumen from '@/components/DatoResumen';
import GraficoBarras from '@/components/GraficoBarras';
import { IconoMas } from '@/components/Iconos';

export default function PaginaDashboard() {
  const usuario = useUsuario();
  const [datos, setDatos] = useState(null);
  const [error, setError] = useState('');

  // Se ejecuta una vez, al abrir la pantalla
  useEffect(() => {
    api('/api/reportes')
      .then(setDatos)
      .catch((e) => setError(e.message));
  }, []);

  return (
    <>
      <h1 className="sr-only">Inicio</h1>
      <p className="mb-3 text-ink-soft">Hola, {usuario.nombre}.</p>

      <Alerta>{error}</Alerta>
      {!datos && !error && <p className="text-ink-soft">Cargando…</p>}

      {datos && (
        <div className="space-y-5">
          {/* ---------- Visor de caja ---------- */}
          <section className="overflow-hidden rounded-md bg-ink text-papel">
            <div className="flex flex-col gap-5 p-5 sm:flex-row sm:items-end sm:justify-between sm:p-6">
              <div>
                <p className="text-papel/70">Vendido hoy</p>
                <p className="font-display font-bold leading-none tabular-nums text-cartel">
                  <span className="mr-2 text-3xl text-cartel/80 sm:text-4xl">Bs</span>
                  <span className="text-7xl sm:text-8xl">{datos.hoy.total.toFixed(2)}</span>
                </p>
                <p className="mt-2 text-papel/70">
                  {datos.hoy.cantidad === 1 ? '1 venta registrada' : `${datos.hoy.cantidad} ventas registradas`}
                </p>
              </div>
              <Link href="/ventas/nueva" className="btn-primario !min-h-12 text-base sm:self-end">
                <IconoMas />
                Nueva venta
              </Link>
            </div>

            {/* Celular: 2 columnas y el catálogo abajo; computadora: 3 columnas */}
            <div className="grid grid-cols-2 gap-x-4 gap-y-4 border-t border-papel/15 px-5 py-4 sm:grid-cols-3 sm:px-6">
              <DatoResumen oscuro titulo="Últimos 7 días" valor={bs(datos.rango.total)} detalle={datos.rango.cantidad === 1 ? '1 venta' : `${datos.rango.cantidad} ventas`} />
              <DatoResumen oscuro titulo="Venta promedio" valor={bs(datos.rango.promedio)} detalle="por venta" />
              <div className="col-span-2 sm:col-span-1">
                <DatoResumen oscuro titulo="Catálogo" valor={`${datos.totales.productos} productos`} detalle={`${datos.totales.clientes} clientes registrados`} />
              </div>
            </div>
          </section>

          {/* ---------- Gráfico ---------- */}
          <section className="hoja">
            <h2 className="titulo-seccion mb-4">Ventas por día (Bs)</h2>
            <GraficoBarras
              resaltarUltimo
              datos={datos.porDia.map((d) => ({ etiqueta: diaCorto(d.dia), valor: d.total }))}
            />
          </section>

          <div className="grid gap-5 lg:grid-cols-2">
            {/* ---------- Más vendidos ---------- */}
            <section className="hoja">
              <h2 className="titulo-seccion mb-3">Productos más vendidos</h2>
              {datos.topProductos.length === 0 ? (
                <p className="text-ink-soft">Aún no hay ventas en este período. Registra la primera con “Nueva venta”.</p>
              ) : (
                <ol className="divide-y divide-ink/10">
                  {datos.topProductos.map((p, i) => (
                    <li key={p.nombre} className="flex items-baseline gap-3 py-2.5">
                      <span className="w-5 font-display text-xl font-bold text-ink-soft">{i + 1}</span>
                      <span className="font-medium">{p.nombre}</span>
                      <span className="puntos" />
                      <span className="shrink-0 tabular-nums text-ink-soft">
                        {p.unidades} u. <span className="ml-1 font-semibold text-ink">{bs(p.total)}</span>
                      </span>
                    </li>
                  ))}
                </ol>
              )}
            </section>

            {/* ---------- Alerta de stock ---------- */}
            <section className="hoja">
              <h2 className="titulo-seccion mb-3">Stock bajo</h2>
              {datos.stockBajo.length === 0 ? (
                <p className="text-ink-soft">Todos los productos tienen stock suficiente.</p>
              ) : (
                <ul className="divide-y divide-ink/10">
                  {datos.stockBajo.map((p) => (
                    <li key={p.id} className="flex items-center justify-between gap-3 py-2.5">
                      <span className="font-medium">{p.nombre}</span>
                      <span className={p.stock === 0 ? 'insignia-roja' : 'insignia-ambar'}>
                        {p.stock === 0 ? 'Agotado' : `Quedan ${p.stock}`}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </div>
        </div>
      )}
    </>
  );
}
