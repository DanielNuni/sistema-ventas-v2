'use client';
// ============================================================
//  /reportes  -  Reportes de ventas con rango de fechas elegible
// ============================================================
import { useCallback, useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { bs, diaCorto, fechaISO, NOMBRE_METODO } from '@/lib/formato';
import Encabezado from '@/components/Encabezado';
import Alerta from '@/components/Alerta';
import Tabla from '@/components/Tabla';
import Campo from '@/components/Campo';
import DatoResumen from '@/components/DatoResumen';
import GraficoBarras from '@/components/GraficoBarras';

export default function PaginaReportes() {
  const [desde, setDesde] = useState(fechaISO(6));
  const [hasta, setHasta] = useState(fechaISO(0));
  const [datos, setDatos] = useState(null);
  const [error, setError] = useState('');

  const cargar = useCallback(async () => {
    try {
      setError('');
      setDatos(await api(`/api/reportes?desde=${desde}&hasta=${hasta}`));
    } catch (e) {
      setError(e.message);
    }
  }, [desde, hasta]);

  useEffect(() => {
    cargar();
  }, [cargar]);

  // Botones de rango rápido
  function rangoRapido(diasAtras) {
    setDesde(fechaISO(diasAtras));
    setHasta(fechaISO(0));
  }

  const columnasProductos = [
    { titulo: 'Producto', campo: 'nombre' },
    { titulo: 'Unidades', alinear: 'derecha', campo: 'unidades' },
    { titulo: 'Total vendido', alinear: 'derecha', render: (p) => bs(p.total) },
  ];
  const columnasMetodos = [
    { titulo: 'Método', render: (m) => NOMBRE_METODO[m.metodo_pago] },
    { titulo: 'Ventas', alinear: 'derecha', campo: 'cantidad' },
    { titulo: 'Total', alinear: 'derecha', render: (m) => bs(m.total) },
  ];
  const columnasDias = [
    { titulo: 'Día', render: (d) => diaCorto(d.dia) },
    { titulo: 'Ventas', alinear: 'derecha', campo: 'cantidad' },
    { titulo: 'Total', alinear: 'derecha', render: (d) => bs(d.total) },
  ];

  return (
    <>
      <Encabezado titulo="Reportes" subtitulo="Ventas completadas (las anuladas no se cuentan)" />

      {/* Filtros */}
      <div className="hoja mb-5 space-y-3">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <Campo etiqueta="Desde">
            <input type="date" className="input" value={desde} onChange={(e) => setDesde(e.target.value)} />
          </Campo>
          <Campo etiqueta="Hasta">
            <input type="date" className="input" value={hasta} onChange={(e) => setHasta(e.target.value)} />
          </Campo>
        </div>
        <div className="flex flex-wrap gap-2">
          <button onClick={() => rangoRapido(0)} className="btn-secundario btn-chico">Hoy</button>
          <button onClick={() => rangoRapido(6)} className="btn-secundario btn-chico">7 días</button>
          <button onClick={() => rangoRapido(29)} className="btn-secundario btn-chico">30 días</button>
        </div>
      </div>

      <div className="mb-4">
        <Alerta>{error}</Alerta>
      </div>
      {!datos && !error && <p className="text-ink-soft">Cargando…</p>}

      {datos && (
        <div className="space-y-6">
          {/* Tres cifras separadas por líneas finas (sin cajas repetidas) */}
          <div className="hoja grid grid-cols-1 gap-4 divide-y divide-ink/15 sm:grid-cols-3 sm:divide-x sm:divide-y-0 [&>*]:pt-4 first:[&>*]:pt-0 sm:[&>*]:px-5 sm:[&>*]:pt-0 sm:first:[&>*]:pl-0">
            <DatoResumen titulo="Total vendido" valor={bs(datos.rango.total)} />
            <DatoResumen titulo="Cantidad de ventas" valor={datos.rango.cantidad} />
            <DatoResumen titulo="Venta promedio" valor={bs(datos.rango.promedio)} />
          </div>

          <section className="hoja">
            <h2 className="titulo-seccion mb-4">Ventas por día (Bs)</h2>
            <GraficoBarras datos={datos.porDia.map((d) => ({ etiqueta: diaCorto(d.dia), valor: d.total }))} />
          </section>

          <section>
            <h2 className="titulo-seccion mb-2.5">Productos más vendidos</h2>
            <Tabla filas={datos.topProductos} columnas={columnasProductos} vacio="Sin ventas en este período." />
          </section>

          <section>
            <h2 className="titulo-seccion mb-2.5">Ventas por método de pago</h2>
            <Tabla filas={datos.porMetodo} columnas={columnasMetodos} vacio="Sin ventas en este período." />
          </section>

          <section>
            <h2 className="titulo-seccion mb-2.5">Detalle por día</h2>
            <Tabla filas={datos.porDia.map((d) => ({ ...d, id: d.dia }))} columnas={columnasDias} />
          </section>

          <section>
            <h2 className="titulo-seccion mb-2.5">Productos con stock bajo</h2>
            <Tabla
              filas={datos.stockBajo}
              vacio="Todos los productos tienen stock suficiente."
              columnas={[
                { titulo: 'Código', campo: 'codigo' },
                { titulo: 'Producto', campo: 'nombre', principal: true },
                { titulo: 'Stock', alinear: 'derecha', render: (p) => <span className={p.stock === 0 ? 'insignia-roja' : 'insignia-ambar'}>{p.stock === 0 ? 'Agotado' : p.stock}</span> },
                { titulo: 'Mínimo', alinear: 'derecha', campo: 'stock_minimo' },
              ]}
            />
          </section>
        </div>
      )}
    </>
  );
}
