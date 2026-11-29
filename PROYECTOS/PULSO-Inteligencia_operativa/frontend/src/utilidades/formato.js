const ZONA_HORARIA = 'America/Bogota';

const formateadorMoneda = new Intl.NumberFormat('es-CO', {
  style: 'currency',
  currency: 'COP',
  maximumFractionDigits: 0,
});
const formateadorNumero = new Intl.NumberFormat('es-CO');

export const formatearMoneda = (valor) => formateadorMoneda.format(Number(valor ?? 0));
export const formatearNumero = (valor) => formateadorNumero.format(Number(valor ?? 0));

/** Moneda abreviada para ejes de gráficos: $1,2 M, $350 mil. */
export function formatearMonedaCorta(valor) {
  const numero = Number(valor ?? 0);
  if (Math.abs(numero) >= 1_000_000) return `$${(numero / 1_000_000).toFixed(1).replace('.', ',')} M`;
  if (Math.abs(numero) >= 1_000) return `$${Math.round(numero / 1_000)} mil`;
  return `$${numero}`;
}

export function formatearFechaHora(iso) {
  if (!iso) return '—';
  return new Intl.DateTimeFormat('es-CO', {
    timeZone: ZONA_HORARIA, day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit',
  }).format(new Date(iso));
}

/** Fecha en formato ISO (yyyy-mm-dd) sin conversión de zona horaria. */
export function formatearFecha(fechaIso) {
  if (!fechaIso) return '—';
  const [anio, mes, dia] = fechaIso.split('-').map(Number);
  return new Intl.DateTimeFormat('es-CO', { day: '2-digit', month: 'short', year: 'numeric' })
    .format(new Date(anio, mes - 1, dia));
}

export function formatearDiaCorto(fechaIso) {
  const [anio, mes, dia] = fechaIso.split('-').map(Number);
  return new Intl.DateTimeFormat('es-CO', { day: 'numeric', month: 'short' }).format(new Date(anio, mes - 1, dia));
}

/** Fecha de hoy en Bogotá como yyyy-mm-dd. */
export function hoyIso() {
  return new Date().toLocaleDateString('en-CA', { timeZone: ZONA_HORARIA });
}

export function sumarDias(fechaIso, dias) {
  const [anio, mes, dia] = fechaIso.split('-').map(Number);
  const fecha = new Date(Date.UTC(anio, mes - 1, dia + dias));
  return fecha.toISOString().slice(0, 10);
}

/** Rangos rápidos del dashboard y los reportes. */
export function rangoRapido(clave) {
  const hoy = hoyIso();
  switch (clave) {
    case 'hoy':
      return { desde: hoy, hasta: hoy };
    case '7dias':
      return { desde: sumarDias(hoy, -6), hasta: hoy };
    case '30dias':
      return { desde: sumarDias(hoy, -29), hasta: hoy };
    case 'mes':
      return { desde: `${hoy.slice(0, 8)}01`, hasta: hoy };
    default:
      return { desde: sumarDias(hoy, -29), hasta: hoy };
  }
}

export function variacionPorcentual(actual, anterior) {
  const a = Number(actual ?? 0);
  const b = Number(anterior ?? 0);
  if (b === 0) return a === 0 ? 0 : null; // sin base de comparación
  return ((a - b) / b) * 100;
}

export const ETIQUETAS = {
  rol: { ADMIN: 'Administrador', MANAGER: 'Gerente', CASHIER: 'Cajero' },
  metodoPago: { CASH: 'Efectivo', TRANSFER: 'Transferencia', CARD: 'Tarjeta', OTHER: 'Otro' },
  estadoVenta: { COMPLETED: 'Completada', CANCELLED: 'Anulada' },
  movimiento: {
    ENTRY: 'Entrada', EXIT: 'Salida', ADJUSTMENT: 'Ajuste', SALE: 'Venta', SALE_CANCEL: 'Anulación de venta',
  },
  categoriaGasto: {
    RENT: 'Arriendo', UTILITIES: 'Servicios', TRANSPORT: 'Transporte', PURCHASES: 'Compras',
    PAYROLL: 'Nómina', MAINTENANCE: 'Mantenimiento', OTHER: 'Otros',
  },
  estadoGasto: { PAID: 'Pagado', PENDING: 'Pendiente' },
};
