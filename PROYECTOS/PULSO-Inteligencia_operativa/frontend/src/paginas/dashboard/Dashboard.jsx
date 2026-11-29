import { useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, Banknote, CalendarClock, Package, PiggyBank, Receipt, ShoppingBag, Ticket } from 'lucide-react';
import { apiDashboard } from '../../servicios/api.js';
import { useDatos } from '../../hooks/useDatos.js';
import {
  ETIQUETAS, formatearFecha, formatearMoneda, formatearNumero, rangoRapido, variacionPorcentual,
} from '../../utilidades/formato.js';
import EncabezadoPagina from '../../componentes/ui/EncabezadoPagina.jsx';
import FiltroPeriodo from '../../componentes/ui/FiltroPeriodo.jsx';
import Tarjeta from '../../componentes/ui/Tarjeta.jsx';
import Esqueleto from '../../componentes/ui/Esqueleto.jsx';
import EstadoVacio from '../../componentes/ui/EstadoVacio.jsx';
import Insignia from '../../componentes/ui/Insignia.jsx';
import Boton from '../../componentes/ui/Boton.jsx';
import TarjetaIndicador from './TarjetaIndicador.jsx';
import { GraficoBarrasHorizontales, GraficoDona, GraficoTendencia, nombreMetodoPago } from './Graficos.jsx';

const hoyEsVencido = (fechaIso) => fechaIso < new Date().toLocaleDateString('en-CA', { timeZone: 'America/Bogota' });

export default function Dashboard() {
  const [periodo, setPeriodo] = useState({ clave: '30dias', ...rangoRapido('30dias') });
  const { datos, cargando, error, recargar } = useDatos(
    () => apiDashboard.consultar(periodo.desde, periodo.hasta),
    [periodo.desde, periodo.hasta],
  );

  const resumen = datos?.summary;
  const anterior = datos?.previousPeriod;
  const variacion = (campo) => (resumen ? variacionPorcentual(resumen[campo], anterior[campo]) : undefined);
  const hayVentas = resumen && resumen.transactions > 0;

  return (
    <div className="animar-aparecer">
      <EncabezadoPagina
        titulo="Dashboard"
        descripcion="Cómo va tu negocio en el periodo seleccionado, comparado con el periodo anterior."
        acciones={<FiltroPeriodo periodo={periodo} onCambiar={setPeriodo} />}
      />

      {error && (
        <Tarjeta className="mb-6">
          <EstadoVacio icono={AlertTriangle} titulo="No pudimos cargar el dashboard" descripcion={error}
            accion={<Boton onClick={recargar}>Reintentar</Boton>} />
        </Tarjeta>
      )}

      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <TarjetaIndicador destacada titulo="Ventas" icono={Banknote} cargando={cargando}
          valor={formatearMoneda(resumen?.totalSales)} variacion={variacion('totalSales')} nota="vs. periodo anterior" />
        <TarjetaIndicador titulo="Transacciones" icono={Receipt} cargando={cargando}
          valor={formatearNumero(resumen?.transactions)} variacion={variacion('transactions')} />
        <TarjetaIndicador titulo="Ticket promedio" icono={Ticket} cargando={cargando}
          valor={formatearMoneda(resumen?.averageTicket)} variacion={variacion('averageTicket')} />
        <TarjetaIndicador titulo="Productos vendidos" icono={ShoppingBag} cargando={cargando}
          valor={formatearNumero(resumen?.unitsSold)} variacion={variacion('unitsSold')} nota="unidades" />
        <TarjetaIndicador titulo="Gastos registrados" icono={Banknote} cargando={cargando} invertir
          valor={formatearMoneda(resumen?.expensesTotal)} variacion={variacion('expensesTotal')} />
        <TarjetaIndicador titulo="Ganancia bruta estimada" icono={PiggyBank} cargando={cargando}
          valor={formatearMoneda(resumen?.grossProfitEstimated)} variacion={variacion('grossProfitEstimated')}
          nota="sin IVA ni gastos" />
        <TarjetaIndicador titulo="Stock bajo" icono={Package} cargando={cargando}
          valor={formatearNumero(resumen?.lowStockCount)} nota="productos por reponer" />
        <TarjetaIndicador titulo="Pagos próximos" icono={CalendarClock} cargando={cargando}
          valor={formatearNumero(datos?.upcomingExpenses?.length)} nota="vencen en 7 días o antes" />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <Tarjeta titulo="Tendencia de ventas" className="lg:col-span-2" accion={<span className="text-xs text-tinta-500">Por día</span>}>
          {cargando ? <Esqueleto className="h-64 w-full" /> : hayVentas
            ? <GraficoTendencia datos={datos.trend} />
            : <EstadoVacio titulo="Aún no hay ventas en este periodo" descripcion="Registra ventas desde el punto de venta para ver la tendencia." />}
        </Tarjeta>

        <Tarjeta titulo="Métodos de pago">
          {cargando ? <Esqueleto className="h-52 w-full" /> : datos?.paymentMethods?.length
            ? <GraficoDona datos={datos.paymentMethods.map((m) => ({ ...m, nombre: nombreMetodoPago(m.method) }))} claveValor="total" claveNombre="nombre" />
            : <EstadoVacio titulo="Sin datos" />}
        </Tarjeta>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <Tarjeta titulo="Productos más vendidos" className="lg:col-span-1" accion={<span className="text-xs text-tinta-500">Unidades</span>}>
          {cargando ? <Esqueleto className="h-56 w-full" /> : datos?.topProducts?.length
            ? <GraficoBarrasHorizontales datos={datos.topProducts} claveEtiqueta="name" claveValor="units" nombreValor="Unidades" altura={240} />
            : <EstadoVacio titulo="Sin ventas" />}
        </Tarjeta>

        <Tarjeta titulo="Productos con stock bajo" accion={<Link to="/app/inventario" className="text-xs font-semibold text-pulso-600 hover:underline">Ir a inventario</Link>}>
          {cargando ? <Esqueleto className="h-56 w-full" /> : datos?.lowStockProducts?.length ? (
            <ul className="divide-y divide-calido-100">
              {datos.lowStockProducts.map((producto) => (
                <li key={producto.id} className="flex items-center justify-between gap-3 py-2.5 first:pt-0 last:pb-0">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-tinta-900">{producto.name}</p>
                    <p className="text-xs text-tinta-500">Mínimo: {producto.minStock}</p>
                  </div>
                  <Insignia tono={producto.stock === 0 ? 'peligro' : 'alerta'}>
                    {producto.stock === 0 ? 'Agotado' : `${producto.stock} u.`}
                  </Insignia>
                </li>
              ))}
            </ul>
          ) : <EstadoVacio titulo="Todo en orden" descripcion="Ningún producto está por debajo de su stock mínimo." />}
        </Tarjeta>

        <Tarjeta titulo="Pagos pendientes" accion={<Link to="/app/gastos" className="text-xs font-semibold text-pulso-600 hover:underline">Ver gastos</Link>}>
          {cargando ? <Esqueleto className="h-56 w-full" /> : datos?.upcomingExpenses?.length ? (
            <ul className="divide-y divide-calido-100">
              {datos.upcomingExpenses.map((gasto) => (
                <li key={gasto.id} className="flex items-center justify-between gap-3 py-2.5 first:pt-0 last:pb-0">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-tinta-900">{gasto.description}</p>
                    <p className="text-xs text-tinta-500">{ETIQUETAS.categoriaGasto[gasto.category]} · vence {formatearFecha(gasto.dueDate)}</p>
                  </div>
                  <div className="text-right">
                    <p className="cifras text-sm font-bold text-tinta-900">{formatearMoneda(gasto.amount)}</p>
                    {hoyEsVencido(gasto.dueDate) && <Insignia tono="peligro">Vencido</Insignia>}
                  </div>
                </li>
              ))}
            </ul>
          ) : <EstadoVacio titulo="Sin pagos próximos" descripcion="No tienes compromisos por vencer esta semana." />}
        </Tarjeta>
      </div>

      <p className="mt-6 text-xs leading-relaxed text-tinta-500">
        <strong>Nota:</strong> la ganancia bruta es una <em>estimación</em>: ventas sin IVA menos el costo de compra de lo vendido.
        No es utilidad neta contable (no incluye gastos operativos, nómina ni impuestos).
      </p>
    </div>
  );
}
