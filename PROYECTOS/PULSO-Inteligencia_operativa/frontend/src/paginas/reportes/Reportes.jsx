import { useState } from 'react';
import { Download } from 'lucide-react';
import { apiReportes } from '../../servicios/api.js';
import { mensajeDeError } from '../../servicios/clienteHttp.js';
import { useDatos } from '../../hooks/useDatos.js';
import { ETIQUETAS, formatearMoneda, formatearNumero, rangoRapido } from '../../utilidades/formato.js';
import Boton from '../../componentes/ui/Boton.jsx';
import EncabezadoPagina from '../../componentes/ui/EncabezadoPagina.jsx';
import EstadoVacio from '../../componentes/ui/EstadoVacio.jsx';
import Esqueleto from '../../componentes/ui/Esqueleto.jsx';
import FiltroPeriodo from '../../componentes/ui/FiltroPeriodo.jsx';
import { useNotificar } from '../../componentes/ui/Notificaciones.jsx';
import Tabla from '../../componentes/ui/Tabla.jsx';
import Tarjeta from '../../componentes/ui/Tarjeta.jsx';
import { GraficoBarrasHorizontales, GraficoDona, GraficoTendencia, nombreMetodoPago } from '../dashboard/Graficos.jsx';

const AGRUPACIONES = [['day', 'Por día'], ['week', 'Por semana'], ['month', 'Por mes']];

export default function Reportes() {
  const notificar = useNotificar();
  const [periodo, setPeriodo] = useState({ clave: '30dias', ...rangoRapido('30dias') });
  const [agrupacion, setAgrupacion] = useState('day');
  const parametros = { from: periodo.desde, to: periodo.hasta };

  const { datos, cargando, error, recargar } = useDatos(async () => {
    const [tendencia, productos, categorias, metodos, gastos, bajoRendimiento] = await Promise.all([
      apiReportes.tendencia({ ...parametros, groupBy: agrupacion }),
      apiReportes.porProducto({ ...parametros, limit: 15 }),
      apiReportes.porCategoria(parametros),
      apiReportes.metodosDePago(parametros),
      apiReportes.gastosPorCategoria(parametros),
      apiReportes.bajoRendimiento({ ...parametros, limit: 8 }),
    ]);
    return { tendencia, productos, categorias, metodos, gastos, bajoRendimiento };
  }, [periodo.desde, periodo.hasta, agrupacion]);

  const exportar = async (ruta, nombre, extra = {}) => {
    try { await apiReportes.descargarCsv(ruta, { ...parametros, ...extra }, nombre); }
    catch (excepcion) { notificar.error(mensajeDeError(excepcion)); }
  };

  const columnasProductos = [
    { clave: 'name', titulo: 'Producto', render: (p) => <span className="font-semibold text-tinta-900">{p.name}</span> },
    { clave: 'units', titulo: 'Unidades', alinear: 'derecha', render: (p) => formatearNumero(p.units) },
    { clave: 'revenue', titulo: 'Ventas', alinear: 'derecha', render: (p) => formatearMoneda(p.revenue) },
    { clave: 'estimatedMargin', titulo: 'Margen bruto est.', alinear: 'derecha', ocultarEnMovil: true, render: (p) => <span className="font-semibold text-exito-600">{formatearMoneda(p.estimatedMargin)}</span> },
  ];
  const columnasBajas = [
    { clave: 'name', titulo: 'Producto', render: (p) => <span className="font-semibold text-tinta-900">{p.name}</span> },
    { clave: 'units', titulo: 'Vendidas', alinear: 'derecha' },
    { clave: 'stock', titulo: 'En stock', alinear: 'derecha' },
  ];

  const sinDatos = !cargando && datos && datos.tendencia.length === 0;

  return (
    <div className="animar-aparecer">
      <EncabezadoPagina titulo="Reportes" descripcion="Analiza qué se vende, qué rinde y a dónde se va el dinero."
        acciones={<FiltroPeriodo periodo={periodo} onCambiar={setPeriodo} />} />

      {error && <Tarjeta className="mb-6"><EstadoVacio titulo="No se pudieron cargar los reportes" descripcion={error} accion={<Boton onClick={recargar}>Reintentar</Boton>} /></Tarjeta>}

      <div className="grid gap-6 lg:grid-cols-3">
        <Tarjeta className="lg:col-span-3" titulo="Ventas en el tiempo"
          accion={<div className="flex items-center gap-2">
            <select aria-label="Agrupación" value={agrupacion} onChange={(e) => setAgrupacion(e.target.value)} className="h-8 rounded-lg border border-calido-300 bg-white px-2 text-xs">
              {AGRUPACIONES.map(([clave, texto]) => <option key={clave} value={clave}>{texto}</option>)}
            </select>
            <Boton variante="secundario" tamano="sm" icono={Download} onClick={() => exportar('/reports/sales-trend/export', 'ventas-por-periodo.csv', { groupBy: agrupacion })}>CSV</Boton>
          </div>}>
          {cargando ? <Esqueleto className="h-64 w-full" /> : sinDatos
            ? <EstadoVacio titulo="Sin ventas en este periodo" descripcion="Prueba con un rango de fechas más amplio." />
            : <GraficoTendencia datos={datos?.tendencia ?? []} />}
        </Tarjeta>

        <Tarjeta className="lg:col-span-2" titulo="Ventas por producto" cuerpoClassName="!p-0"
          accion={<Boton variante="secundario" tamano="sm" icono={Download} onClick={() => exportar('/reports/sales-by-product/export', 'ventas-por-producto.csv')}>CSV</Boton>}>
          <Tabla columnas={columnasProductos} filas={datos?.productos} cargando={cargando} claveFila={(p) => p.productId} />
        </Tarjeta>

        <Tarjeta titulo="Ventas por categoría">
          {cargando ? <Esqueleto className="h-52 w-full" /> : datos?.categorias.length
            ? <GraficoDona datos={datos.categorias} claveValor="revenue" claveNombre="category" altura={180} /> : <EstadoVacio titulo="Sin datos" />}
        </Tarjeta>

        <Tarjeta titulo="Métodos de pago">
          {cargando ? <Esqueleto className="h-52 w-full" /> : datos?.metodos.length
            ? <GraficoDona datos={datos.metodos.map((m) => ({ ...m, nombre: nombreMetodoPago(m.method) }))} claveValor="total" claveNombre="nombre" altura={180} /> : <EstadoVacio titulo="Sin datos" />}
        </Tarjeta>

        <Tarjeta titulo="Gastos por categoría">
          {cargando ? <Esqueleto className="h-52 w-full" /> : datos?.gastos.length
            ? <GraficoBarrasHorizontales datos={datos.gastos.map((g) => ({ ...g, nombre: ETIQUETAS.categoriaGasto[g.category] }))}
              claveEtiqueta="nombre" claveValor="total" nombreValor="Gastos" formatoValor={formatearMoneda} altura={220} /> : <EstadoVacio titulo="Sin gastos en el periodo" />}
        </Tarjeta>

        <Tarjeta titulo="Productos de bajo rendimiento" cuerpoClassName="!p-0">
          <Tabla columnas={columnasBajas} filas={datos?.bajoRendimiento} cargando={cargando} claveFila={(p) => p.productId} />
        </Tarjeta>
      </div>

      <p className="mt-6 text-xs leading-relaxed text-tinta-500">
        El margen bruto es una estimación (ventas sin IVA menos costo de compra). No incluye gastos operativos ni es utilidad neta contable.
        Las ventas por categoría usan la categoría actual del producto.
      </p>
    </div>
  );
}
