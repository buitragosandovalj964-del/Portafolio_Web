import { BarraNavegacion } from "@/componentes/landing/BarraNavegacion";
import { ContenidoConDatos } from "@/componentes/landing/ContenidoConDatos";
import { LlamadoAccion } from "@/componentes/landing/LlamadoAccion";
import { SeccionComoFunciona } from "@/componentes/landing/SeccionComoFunciona";
import { SeccionTecnologia } from "@/componentes/landing/SeccionTecnologia";

export default function PaginaInicio() {
  return (
    <main>
      <BarraNavegacion />
      <ContenidoConDatos />
      <SeccionComoFunciona />
      <SeccionTecnologia />
      <LlamadoAccion />
    </main>
  );
}
