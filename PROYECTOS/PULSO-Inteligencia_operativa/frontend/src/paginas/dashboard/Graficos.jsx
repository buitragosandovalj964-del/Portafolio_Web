import {
  Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis,
} from 'recharts';
import { ETIQUETAS, formatearDiaCorto, formatearMoneda, formatearMonedaCorta, formatearNumero } from '../../utilidades/formato.js';

// Paleta de gráficos: azul noche como protagonista, naranja como acento. Ver estilos/index.css.
export const COLORES_GRAFICO = ['#f97316', '#1c2d5e', '#16a34a', '#8d94ad', '#2b4080', '#fb923c'];

const ESTILO_EJE = { fontSize: 11, fill: '#6b7390' };

function CuadroInformacion({ active, payload, label, formatoEtiqueta, formatoValor = formatearMoneda }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-xl border border-calido-200 bg-white px-3 py-2 text-xs shadow-elevada">
      <p className="mb-1 font-bold text-tinta-900">{formatoEtiqueta ? formatoEtiqueta(label) : label}</p>
      {payload.map((elemento) => (
        <p key={elemento.dataKey} className="cifras text-tinta-700">
          {elemento.name}: <span className="font-bold text-tinta-900">{formatoValor(elemento.value)}</span>
        </p>
      ))}
    </div>
  );
}

export function GraficoTendencia({ datos, altura = 260 }) {
  return (
    <ResponsiveContainer width="100%" height={altura}>
      <AreaChart data={datos} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
        <defs>
          <linearGradient id="relleno-ventas" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#f97316" stopOpacity={0.28} />
            <stop offset="100%" stopColor="#f97316" stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke="#ebe5da" vertical={false} />
        <XAxis dataKey="period" tickFormatter={formatearDiaCorto} tick={ESTILO_EJE} tickLine={false} axisLine={false}
          minTickGap={28} />
        <YAxis tickFormatter={formatearMonedaCorta} tick={ESTILO_EJE} tickLine={false} axisLine={false} width={84} />
        <Tooltip content={<CuadroInformacion formatoEtiqueta={formatearDiaCorto} />} cursor={{ stroke: '#d9d1c2' }} />
        <Area type="monotone" dataKey="total" name="Ventas" stroke="#f97316" strokeWidth={2.5} fill="url(#relleno-ventas)" />
      </AreaChart>
    </ResponsiveContainer>
  );
}

export function GraficoBarrasHorizontales({ datos, claveEtiqueta, claveValor, nombreValor, formatoValor = formatearNumero, altura = 260 }) {
  return (
    <ResponsiveContainer width="100%" height={altura}>
      <BarChart data={datos} layout="vertical" margin={{ top: 0, right: 16, left: 0, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#ebe5da" horizontal={false} />
        <XAxis type="number" tick={ESTILO_EJE} tickLine={false} axisLine={false} tickFormatter={formatoValor === formatearMoneda ? formatearMonedaCorta : undefined} />
        <YAxis type="category" dataKey={claveEtiqueta} tick={{ ...ESTILO_EJE, fill: '#3b4460' }} tickLine={false} axisLine={false} width={140} />
        <Tooltip content={<CuadroInformacion formatoValor={formatoValor} />} cursor={{ fill: '#f5f1ea' }} />
        <Bar dataKey={claveValor} name={nombreValor} fill="#1c2d5e" radius={[0, 6, 6, 0]} barSize={18} />
      </BarChart>
    </ResponsiveContainer>
  );
}

export function GraficoDona({ datos, claveValor, claveNombre, altura = 220 }) {
  const total = datos.reduce((suma, fila) => suma + Number(fila[claveValor]), 0);
  return (
    <div className="flex flex-col items-center gap-4 sm:flex-row">
      <div className="relative" style={{ width: altura, height: altura }}>
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie data={datos} dataKey={claveValor} nameKey={claveNombre} innerRadius="62%" outerRadius="92%" paddingAngle={2} stroke="none">
              {datos.map((fila, indice) => <Cell key={fila[claveNombre]} fill={COLORES_GRAFICO[indice % COLORES_GRAFICO.length]} />)}
            </Pie>
            <Tooltip content={<CuadroInformacion />} />
          </PieChart>
        </ResponsiveContainer>
        <div className="pointer-events-none absolute inset-0 grid place-items-center text-center">
          <div>
            <p className="text-[11px] text-tinta-500">Total</p>
            <p className="cifras text-sm font-extrabold text-tinta-900">{formatearMonedaCorta(total)}</p>
          </div>
        </div>
      </div>
      <ul className="w-full space-y-2 text-sm">
        {datos.map((fila, indice) => (
          <li key={fila[claveNombre]} className="flex items-center justify-between gap-3">
            <span className="flex items-center gap-2 text-tinta-700">
              <span className="size-2.5 rounded-full" style={{ background: COLORES_GRAFICO[indice % COLORES_GRAFICO.length] }} aria-hidden />
              {fila[claveNombre]}
            </span>
            <span className="cifras font-semibold text-tinta-900">{total ? Math.round((fila[claveValor] / total) * 100) : 0}%</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Convierte un método de pago del backend a su etiqueta en español. */
export const nombreMetodoPago = (clave) => ETIQUETAS.metodoPago[clave] ?? clave;
