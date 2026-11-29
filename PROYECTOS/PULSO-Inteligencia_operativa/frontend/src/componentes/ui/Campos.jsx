import { useId } from 'react';

const ESTILO_BASE = `w-full rounded-lg border bg-white px-3 text-sm text-tinta-900 placeholder:text-tinta-400
  transition-colors focus:border-pulso-500 focus:outline-none focus:ring-2 focus:ring-pulso-500/20 disabled:bg-calido-100`;

function Envoltorio({ id, etiqueta, error, ayuda, children }) {
  return (
    <div className="space-y-1.5">
      {etiqueta && (
        <label htmlFor={id} className="block text-xs font-semibold text-tinta-700">
          {etiqueta}
        </label>
      )}
      {children}
      {error ? (
        <p role="alert" className="text-xs text-peligro-500">{error}</p>
      ) : (
        ayuda && <p className="text-xs text-tinta-500">{ayuda}</p>
      )}
    </div>
  );
}

export function CampoTexto({ etiqueta, error, ayuda, className = '', ...resto }) {
  const id = useId();
  return (
    <Envoltorio id={id} etiqueta={etiqueta} error={error} ayuda={ayuda}>
      <input
        id={id}
        aria-invalid={Boolean(error)}
        className={`h-10 ${ESTILO_BASE} ${error ? 'border-peligro-500' : 'border-calido-300'} ${className}`}
        {...resto}
      />
    </Envoltorio>
  );
}

export function CampoSelect({ etiqueta, error, ayuda, children, className = '', ...resto }) {
  const id = useId();
  return (
    <Envoltorio id={id} etiqueta={etiqueta} error={error} ayuda={ayuda}>
      <select
        id={id}
        className={`h-10 ${ESTILO_BASE} ${error ? 'border-peligro-500' : 'border-calido-300'} ${className}`}
        {...resto}
      >
        {children}
      </select>
    </Envoltorio>
  );
}

export function CampoAreaTexto({ etiqueta, error, ayuda, className = '', ...resto }) {
  const id = useId();
  return (
    <Envoltorio id={id} etiqueta={etiqueta} error={error} ayuda={ayuda}>
      <textarea
        id={id}
        rows={3}
        className={`py-2 ${ESTILO_BASE} ${error ? 'border-peligro-500' : 'border-calido-300'} ${className}`}
        {...resto}
      />
    </Envoltorio>
  );
}
