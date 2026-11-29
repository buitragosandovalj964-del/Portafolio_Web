import { useState } from 'react';
import { apiNegocio } from '../../servicios/api.js';
import { mensajeDeError } from '../../servicios/clienteHttp.js';
import { useFormulario } from '../../hooks/useFormulario.js';
import { useSesion } from '../../contexto/ContextoSesion.jsx';
import Boton from '../../componentes/ui/Boton.jsx';
import { CampoTexto } from '../../componentes/ui/Campos.jsx';
import EncabezadoPagina from '../../componentes/ui/EncabezadoPagina.jsx';
import { useNotificar } from '../../componentes/ui/Notificaciones.jsx';
import Tarjeta from '../../componentes/ui/Tarjeta.jsx';

export default function Configuracion() {
  const { negocio, actualizarNegocio } = useSesion();
  const notificar = useNotificar();
  const { valores, cambiar } = useFormulario({
    name: negocio.name, taxId: negocio.taxId ?? '', phone: negocio.phone ?? '', address: negocio.address ?? '',
  });
  const [guardando, setGuardando] = useState(false);

  const guardar = async (evento) => {
    evento.preventDefault();
    setGuardando(true);
    try {
      actualizarNegocio(await apiNegocio.actualizar(valores));
      notificar.exito('Configuración guardada');
    } catch (excepcion) {
      notificar.error(mensajeDeError(excepcion));
    } finally {
      setGuardando(false);
    }
  };

  return (
    <div className="animar-aparecer mx-auto max-w-2xl">
      <EncabezadoPagina titulo="Configuración" descripcion="Datos generales de tu negocio." />
      <Tarjeta>
        <form onSubmit={guardar} className="grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2"><CampoTexto etiqueta="Nombre del negocio" required value={valores.name} onChange={cambiar('name')} /></div>
          <CampoTexto etiqueta="NIT (opcional)" value={valores.taxId} onChange={cambiar('taxId')} />
          <CampoTexto etiqueta="Teléfono" type="tel" value={valores.phone} onChange={cambiar('phone')} />
          <div className="sm:col-span-2"><CampoTexto etiqueta="Dirección" value={valores.address} onChange={cambiar('address')} /></div>
          <div className="sm:col-span-2 flex items-center justify-between">
            <p className="text-xs text-tinta-500">Moneda: {negocio.currency} · Zona horaria: America/Bogota</p>
            <Boton type="submit" cargando={guardando}>Guardar cambios</Boton>
          </div>
        </form>
      </Tarjeta>
    </div>
  );
}
