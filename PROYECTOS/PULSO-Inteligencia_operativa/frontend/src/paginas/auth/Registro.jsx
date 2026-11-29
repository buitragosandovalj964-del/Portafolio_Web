import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useSesion } from '../../contexto/ContextoSesion.jsx';
import { mensajeDeError } from '../../servicios/clienteHttp.js';
import Boton from '../../componentes/ui/Boton.jsx';
import { CampoTexto } from '../../componentes/ui/Campos.jsx';
import PlantillaAuth from './PlantillaAuth.jsx';

const REGLA_CONTRASENA = /^(?=.*[A-Za-z])(?=.*\d).{8,72}$/;

export default function Registro() {
  const navegar = useNavigate();
  const { registrarNegocio } = useSesion();
  const [formulario, setFormulario] = useState({ businessName: '', fullName: '', email: '', password: '' });
  const [errores, setErrores] = useState({});
  const [errorGeneral, setErrorGeneral] = useState('');
  const [cargando, setCargando] = useState(false);

  const cambiar = (campo) => (evento) => setFormulario((previo) => ({ ...previo, [campo]: evento.target.value }));

  const validar = () => {
    const nuevos = {};
    if (!formulario.businessName.trim()) nuevos.businessName = 'Escribe el nombre de tu negocio';
    if (!formulario.fullName.trim()) nuevos.fullName = 'Escribe tu nombre';
    if (!/^\S+@\S+\.\S+$/.test(formulario.email)) nuevos.email = 'Escribe un correo válido';
    if (!REGLA_CONTRASENA.test(formulario.password)) nuevos.password = 'Mínimo 8 caracteres, con al menos una letra y un número';
    setErrores(nuevos);
    return Object.keys(nuevos).length === 0;
  };

  const enviar = async (evento) => {
    evento.preventDefault();
    setErrorGeneral('');
    if (!validar()) return;
    setCargando(true);
    try {
      await registrarNegocio(formulario);
      navegar('/app', { replace: true });
    } catch (excepcion) {
      setErrorGeneral(mensajeDeError(excepcion));
    } finally {
      setCargando(false);
    }
  };

  return (
    <PlantillaAuth
      titulo="Crea tu negocio en PULSO"
      subtitulo="Será tu cuenta de administrador. Luego podrás invitar a tu equipo."
      pie={<>¿Ya tienes cuenta? <Link to="/entrar" className="font-semibold text-pulso-600 hover:underline">Inicia sesión</Link></>}
    >
      <form onSubmit={enviar} className="space-y-4" noValidate>
        <CampoTexto etiqueta="Nombre del negocio" value={formulario.businessName} onChange={cambiar('businessName')} error={errores.businessName} placeholder="Ej: Minimercado El Vecino" />
        <CampoTexto etiqueta="Tu nombre" autoComplete="name" value={formulario.fullName} onChange={cambiar('fullName')} error={errores.fullName} />
        <CampoTexto etiqueta="Correo electrónico" type="email" autoComplete="email" value={formulario.email} onChange={cambiar('email')} error={errores.email} />
        <CampoTexto etiqueta="Contraseña" type="password" autoComplete="new-password" value={formulario.password} onChange={cambiar('password')} error={errores.password}
          ayuda="Mínimo 8 caracteres, con al menos una letra y un número." />
        {errorGeneral && <p role="alert" className="rounded-lg bg-peligro-100 px-3 py-2 text-sm text-peligro-500">{errorGeneral}</p>}
        <Boton type="submit" tamano="lg" className="w-full" cargando={cargando}>Crear mi negocio</Boton>
      </form>
    </PlantillaAuth>
  );
}
