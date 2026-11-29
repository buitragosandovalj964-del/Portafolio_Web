import { useState } from 'react';
import { Pencil, Plus, Tags, Trash2 } from 'lucide-react';
import { apiCategorias } from '../../servicios/api.js';
import { mensajeDeError } from '../../servicios/clienteHttp.js';
import { useDatos } from '../../hooks/useDatos.js';
import Boton from '../../componentes/ui/Boton.jsx';
import { CampoTexto } from '../../componentes/ui/Campos.jsx';
import EncabezadoPagina from '../../componentes/ui/EncabezadoPagina.jsx';
import EstadoVacio from '../../componentes/ui/EstadoVacio.jsx';
import Modal from '../../componentes/ui/Modal.jsx';
import { useNotificar } from '../../componentes/ui/Notificaciones.jsx';
import Tabla from '../../componentes/ui/Tabla.jsx';
import Tarjeta from '../../componentes/ui/Tarjeta.jsx';

function FormularioCategoria({ categoria, onGuardado, onCerrar }) {
  const notificar = useNotificar();
  const [nombre, setNombre] = useState(categoria?.name ?? '');
  const [descripcion, setDescripcion] = useState(categoria?.description ?? '');
  const [error, setError] = useState('');
  const [guardando, setGuardando] = useState(false);

  const guardar = async (evento) => {
    evento.preventDefault();
    setGuardando(true);
    setError('');
    try {
      const cuerpo = { name: nombre, description: descripcion };
      if (categoria) await apiCategorias.actualizar(categoria.id, cuerpo);
      else await apiCategorias.crear(cuerpo);
      notificar.exito(categoria ? 'Categoría actualizada' : 'Categoría creada');
      onGuardado();
    } catch (excepcion) {
      setError(mensajeDeError(excepcion));
    } finally {
      setGuardando(false);
    }
  };

  return (
    <Modal abierto titulo={categoria ? 'Editar categoría' : 'Nueva categoría'} onCerrar={onCerrar}
      pie={<><Boton variante="secundario" onClick={onCerrar}>Cancelar</Boton><Boton type="submit" form="form-categoria" cargando={guardando}>Guardar</Boton></>}>
      <form id="form-categoria" onSubmit={guardar} className="space-y-4">
        <CampoTexto etiqueta="Nombre" required value={nombre} onChange={(e) => setNombre(e.target.value)} />
        <CampoTexto etiqueta="Descripción (opcional)" value={descripcion} onChange={(e) => setDescripcion(e.target.value)} />
        {error && <p role="alert" className="rounded-lg bg-peligro-100 px-3 py-2 text-sm text-peligro-500">{error}</p>}
      </form>
    </Modal>
  );
}

export default function Categorias() {
  const notificar = useNotificar();
  const { datos, cargando, error, recargar } = useDatos(() => apiCategorias.listar(), []);
  const [edicion, setEdicion] = useState(null);

  const eliminar = async (categoria) => {
    if (!window.confirm(`¿Eliminar la categoría "${categoria.name}"?`)) return;
    try {
      await apiCategorias.eliminar(categoria.id);
      notificar.exito('Categoría eliminada');
      recargar();
    } catch (excepcion) {
      notificar.error(mensajeDeError(excepcion));
    }
  };

  const columnas = [
    { clave: 'name', titulo: 'Categoría', render: (c) => <span className="font-semibold text-tinta-900">{c.name}</span> },
    { clave: 'description', titulo: 'Descripción', ocultarEnMovil: true, render: (c) => c.description ?? <span className="text-tinta-400">—</span> },
    { clave: 'acciones', titulo: '', alinear: 'derecha', render: (c) => (
      <div className="flex justify-end gap-1">
        <Boton variante="fantasma" tamano="sm" icono={Pencil} aria-label={`Editar ${c.name}`} onClick={() => setEdicion(c)} />
        <Boton variante="fantasma" tamano="sm" icono={Trash2} aria-label={`Eliminar ${c.name}`} onClick={() => eliminar(c)} />
      </div>) },
  ];

  return (
    <div className="animar-aparecer">
      <EncabezadoPagina titulo="Categorías" descripcion="Organiza tus productos para analizar qué categoría vende más."
        acciones={<Boton icono={Plus} onClick={() => setEdicion({})}>Nueva categoría</Boton>} />
      <Tarjeta cuerpoClassName="!p-0">
        {error ? <EstadoVacio titulo="No se pudieron cargar las categorías" descripcion={error} accion={<Boton onClick={recargar}>Reintentar</Boton>} /> : (
          <Tabla columnas={columnas} filas={datos} cargando={cargando}
            vacio={<EstadoVacio icono={Tags} titulo="Aún no tienes categorías" descripcion="Crea la primera para organizar tus productos." />} />
        )}
      </Tarjeta>
      {edicion && <FormularioCategoria categoria={edicion.id ? edicion : null} onCerrar={() => setEdicion(null)}
        onGuardado={() => { setEdicion(null); recargar(); }} />}
    </div>
  );
}
