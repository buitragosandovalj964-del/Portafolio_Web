"use client";

import { useMemo } from "react";
import { BufferGeometry, Float32BufferAttribute } from "three";
import type { Pais } from "@/dominio/paises";
import { coordenadasAPosicion3D } from "@/utilidades/geografia";

const RADIO_FRONTERAS = 1.003;
/** Un segmento más largo que esto (en grados) se subdivide para que siga la curvatura de la esfera. */
const GRADOS_MAXIMOS_POR_SEGMENTO = 2;

function construirGeometria(paises: Pais[]): BufferGeometry {
  const posiciones: number[] = [];

  for (const pais of paises) {
    for (const anillo of pais.anillos) {
      for (let indice = 0; indice < anillo.length - 1; indice++) {
        const [longitudA, latitudA] = anillo[indice];
        const [longitudB, latitudB] = anillo[indice + 1];
        const pasos = Math.max(
          1,
          Math.ceil(Math.max(Math.abs(longitudB - longitudA), Math.abs(latitudB - latitudA)) / GRADOS_MAXIMOS_POR_SEGMENTO),
        );
        for (let paso = 0; paso < pasos; paso++) {
          const desde = paso / pasos;
          const hasta = (paso + 1) / pasos;
          posiciones.push(
            ...coordenadasAPosicion3D(latitudA + (latitudB - latitudA) * desde, longitudA + (longitudB - longitudA) * desde, RADIO_FRONTERAS),
            ...coordenadasAPosicion3D(latitudA + (latitudB - latitudA) * hasta, longitudA + (longitudB - longitudA) * hasta, RADIO_FRONTERAS),
          );
        }
      }
    }
  }

  const geometria = new BufferGeometry();
  geometria.setAttribute("position", new Float32BufferAttribute(posiciones, 3));
  return geometria;
}

export function FronterasPaises({ paises, visible }: { paises: Pais[]; visible: boolean }) {
  const geometria = useMemo(() => construirGeometria(paises), [paises]);

  return (
    <lineSegments geometry={geometria} visible={visible}>
      <lineBasicMaterial color="#ffffff" transparent opacity={0.55} />
    </lineSegments>
  );
}
