"use client";

import { useEffect, useMemo, useRef } from "react";
import { useTexture } from "@react-three/drei";
import { SRGBColorSpace, Vector3, type ShaderMaterial, type Texture } from "three";
import { rutaPublica } from "@/configuracion/entorno";
import { fragmentoPlaneta, verticePlaneta } from "./shaders/shadersPlaneta";

/** Dirección desde la Tierra hacia el sol (fija; la cámara orbita alrededor). */
export const DIRECCION_SOL = new Vector3(5, 1.5, 3).normalize();

const RUTAS_TEXTURAS = [
  rutaPublica("/texturas/tierra-dia.jpg"),
  rutaPublica("/texturas/tierra-noche.jpg"),
  rutaPublica("/texturas/tierra-oceanos.png"),
];

function configurarTexturas(texturas: Texture | Texture[]) {
  const lista = Array.isArray(texturas) ? texturas : [texturas];
  for (const textura of lista) {
    textura.colorSpace = SRGBColorSpace;
    textura.anisotropy = 8;
  }
}

interface Propiedades {
  /** true = planeta totalmente iluminado (estilo satélite); false = día y noche. */
  modoSatelite?: boolean;
}

export function Planeta({ modoSatelite = false }: Propiedades) {
  const [mapaDia, mapaNoche, mapaOceanos] = useTexture(RUTAS_TEXTURAS, configurarTexturas);
  const material = useRef<ShaderMaterial>(null);

  const uniformes = useMemo(
    () => ({
      mapaDia: { value: mapaDia },
      mapaNoche: { value: mapaNoche },
      mapaOceanos: { value: mapaOceanos },
      direccionSol: { value: DIRECCION_SOL },
      iluminacionTotal: { value: modoSatelite ? 1 : 0 },
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps -- el modo se actualiza aparte, sin recrear los uniformes
    [mapaDia, mapaNoche, mapaOceanos],
  );

  useEffect(() => {
    if (material.current) material.current.uniforms.iluminacionTotal.value = modoSatelite ? 1 : 0;
  }, [modoSatelite]);

  return (
    <mesh>
      <sphereGeometry args={[1, 128, 128]} />
      <shaderMaterial ref={material} uniforms={uniformes} vertexShader={verticePlaneta} fragmentShader={fragmentoPlaneta} />
    </mesh>
  );
}
