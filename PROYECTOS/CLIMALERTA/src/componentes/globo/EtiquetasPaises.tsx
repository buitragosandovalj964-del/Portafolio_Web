"use client";

import { useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import { Billboard, Text } from "@react-three/drei";
import { Vector3 } from "three";
import type { Pais } from "@/dominio/paises";
import { coordenadasAPosicion3D } from "@/utilidades/geografia";

/** Cuanto más cerca está la cámara, más países (de menor prioridad) muestran su nombre. */
function rangoMaximoSegunDistancia(distancia: number): number {
  if (distancia > 3.0) return 2;
  if (distancia > 2.4) return 3;
  if (distancia > 1.9) return 5;
  return 99;
}

/** Instancia mínima de troika-three-text que usamos para animar la opacidad. */
interface TextoTroika {
  fillOpacity: number;
  outlineOpacity: number;
  visible: boolean;
}

interface PropiedadesEtiqueta {
  pais: Pais;
  visible: boolean;
}

function EtiquetaPais({ pais, visible }: PropiedadesEtiqueta) {
  const texto = useRef<TextoTroika>(null);
  const posicion = coordenadasAPosicion3D(pais.latitud, pais.longitud, 1.012);
  const direccion = useRef(new Vector3(...posicion).normalize());

  useFrame(({ camera }) => {
    if (!texto.current) return;
    const alFrente = direccion.current.dot(camera.position.clone().normalize());
    const opacidad = visible ? Math.min(Math.max((alFrente - 0.12) * 5, 0), 1) : 0;
    texto.current.fillOpacity = opacidad;
    texto.current.outlineOpacity = opacidad;
    texto.current.visible = opacidad > 0.01;
  });

  return (
    <Billboard position={posicion}>
      <Text
        ref={texto as never}
        fontSize={0.028}
        color="#ffffff"
        anchorX="center"
        anchorY="middle"
        outlineWidth={0.0035}
        outlineColor="#000000"
        fillOpacity={0}
        outlineOpacity={0}
        visible={false}
      >
        {pais.nombre}
      </Text>
    </Billboard>
  );
}

/** Solo se montan los nombres que corresponden al nivel de zoom actual (montarlos todos bloquea la página). */
export function EtiquetasPaises({ paises, visible }: { paises: Pais[]; visible: boolean }) {
  const [rangoMaximo, setRangoMaximo] = useState(2);

  useFrame(({ camera }) => {
    const nuevoRango = rangoMaximoSegunDistancia(camera.position.length());
    if (nuevoRango !== rangoMaximo) setRangoMaximo(nuevoRango);
  });

  return (
    <>
      {paises
        .filter((pais) => pais.rangoEtiqueta <= rangoMaximo)
        .map((pais) => (
          <EtiquetaPais key={pais.codigo} pais={pais} visible={visible} />
        ))}
    </>
  );
}
