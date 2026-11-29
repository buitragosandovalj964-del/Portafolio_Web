const TONOS = {
  neutro: 'bg-calido-100 text-tinta-700',
  exito: 'bg-exito-100 text-exito-600',
  alerta: 'bg-alerta-100 text-alerta-500',
  peligro: 'bg-peligro-100 text-peligro-500',
  acento: 'bg-pulso-100 text-pulso-600',
  azul: 'bg-noche-100 text-noche-700',
};

export default function Insignia({ tono = 'neutro', children }) {
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${TONOS[tono]}`}>
      {children}
    </span>
  );
}
