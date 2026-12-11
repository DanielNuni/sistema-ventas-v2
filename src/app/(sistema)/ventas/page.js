'use client';
// ============================================================
//  /ventas  -  Historial de ventas con filtros por fecha y estado
// ============================================================
import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { api } from '@/lib/api';
import { bs, fechaHora, fechaISO, NOMBRE_METODO } from '@/lib/formato';
import Encabezado from '@/components/Encabezado';
import Alerta from '@/components/Alerta';
import Tabla from '@/components/Tabla';
import Campo from '@/components/Campo';
import { IconoMas } from '@/components/Iconos';

export default function PaginaVentas() {
  // Por defecto: los últimos 7 días
  const [desde, setDesde] = useState(fechaISO(6));
  const [hasta, setHasta] = useState(fechaISO(0));
  const [estado, setEstado] = useState('');

  const [ventas, setVentas] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');

  const cargar = useCallback(async () => {
    try {
      setError('');
      const parametros = new URLSearchParams({ desde, hasta, estado });
      setVentas(await api(`/api/ventas?${parametros}`));
    } catch (e) {
      setError(e.message);
    } finally {
      setCargando(false);
    }
  }, [desde, hasta, estado]);

  useEffect(() => {
    cargar();
  }, [cargar]);

  // Total de las ventas válidas que se están mostrando
  const completadas = ventas.filter((v) => v.estado === 'completada');
  const totalMostrado = completadas.reduce((suma, v) => suma + v.total, 0);

  const columnas = [
    { titulo: 'N°', principal: true, render: (v) => <span className="font-display text-xl font-semibold">#{v.id}</span> },
    { titulo: 'Fecha', render: (v) => fechaHora(v.fecha) },
    { titulo: 'Cliente', campo: 'cliente' },
    { titulo: 'Vendedor', campo: 'vendedor' },
    { titulo: 'Pago', render: (v) => NOMBRE_METODO[v.metodo_pago] },
    { titulo: 'Total', alinear: 'derecha', render: (v) => <span className="font-semibold">{bs(v.total)}</span> },
    {
      titulo: 'Estado',
      render: (v) => (
        <span className={v.estado === 'completada' ? 'insignia-verde' : 'insignia-roja'}>
          {v.estado === 'completada' ? 'Completada' : 'Anulada'}
        </span>
      ),
    },
  ];

  return (
    <>
      <Encabezado titulo="Ventas" subtitulo="Historial de ventas registradas">
        <Link href="/ventas/nueva" className="btn-primario">
          <IconoMas />
          Nueva venta
        </Link>
      </Encabezado>

      {/* Filtros */}
      <div className="hoja mb-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
        <Campo etiqueta="Desde">
          <input type="date" className="input" value={desde} onChange={(e) => setDesde(e.target.value)} />
        </Campo>
        <Campo etiqueta="Hasta">
          <input type="date" className="input" value={hasta} onChange={(e) => setHasta(e.target.value)} />
        </Campo>
        <Campo etiqueta="Estado">
          <select className="input" value={estado} onChange={(e) => setEstado(e.target.value)}>
            <option value="">Todos</option>
            <option value="completada">Completadas</option>
            <option value="anulada">Anuladas</option>
          </select>
        </Campo>
      </div>

      <div className="mb-4">
        <Alerta>{error}</Alerta>
      </div>

      {cargando ? (
        <p className="text-ink-soft">Cargando…</p>
      ) : (
        <>
          <p className="mb-3 text-ink-soft">
            {completadas.length === 1 ? '1 venta completada' : `${completadas.length} ventas completadas`}, por un total de{' '}
            <strong className="text-ink">{bs(totalMostrado)}</strong>
          </p>
          <Tabla
            filas={ventas}
            columnas={columnas}
            vacio="No hay ventas en este período."
            acciones={(v) => (
              <Link href={`/ventas/${v.id}`} className="btn-secundario btn-chico">
                Ver detalle
              </Link>
            )}
          />
        </>
      )}
    </>
  );
}
