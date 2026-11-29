"use client";

import { COLORES_CATEGORIA } from "@/configuracion/categorias";
import type { EventoClimatico } from "@/dominio/tipos";
import { coordenadasAPosicion3D } from "@/utilidades/geografia";

const TAMANO_POR_SEVERIDAD = { bajo: 0.01, medio: 0.014, alto: 0.02, critico: 0.028 };

interface Propiedades {
  evento: EventoClimatico;
  seleccionado: boolean;
  alSeleccionar: (evento: EventoClimatico) => void;
}

export function MarcadorEvento({ evento, seleccionado, alSeleccionar }: Propiedades) {
  const posicion = coordenadasAPosicion3D(evento.latitud, evento.longitud, 1.01);
  const tamano = TAMANO_POR_SEVERIDAD[evento.severidad] * (seleccionado ? 1.8 : 1);
  const color = COLORES_CATEGORIA[evento.categoria];

  return (
    <mesh
      position={posicion}
      onClick={(clic) => {
        clic.stopPropagation();
        alSeleccionar(evento);
      }}
      onPointerOver={() => (document.body.style.cursor = "pointer")}
      onPointerOut={() => (document.body.style.cursor = "auto")}
    >
      <sphereGeometry args={[tamano, 12, 12]} />
      <meshBasicMaterial color={color} />
    </mesh>
  );
}
