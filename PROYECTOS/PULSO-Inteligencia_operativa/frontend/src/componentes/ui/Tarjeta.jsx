export default function Tarjeta({ titulo, accion, className = '', cuerpoClassName = '', children }) {
  return (
    <section className={`rounded-2xl border border-calido-200 bg-white shadow-tarjeta ${className}`}>
      {(titulo || accion) && (
        <header className="flex items-center justify-between gap-3 border-b border-calido-100 px-5 py-4">
          <h2 className="text-sm font-bold text-tinta-900">{titulo}</h2>
          {accion}
        </header>
      )}
      <div className={`p-5 ${cuerpoClassName}`}>{children}</div>
    </section>
  );
}
