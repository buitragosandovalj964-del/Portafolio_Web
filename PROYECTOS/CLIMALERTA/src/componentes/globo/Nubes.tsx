"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import type { ShaderMaterial } from "three";
import { DIRECCION_SOL } from "./Planeta";
import { fragmentoNubes, verticeNubes } from "./shaders/shadersNubes";

export function Nubes() {
  const material = useRef<ShaderMaterial>(null);
  const uniformes = useMemo(
    () => ({ tiempo: { value: 0 }, direccionSol: { value: DIRECCION_SOL } }),
    [],
  );

  // El ruido se desplaza lentamente para simular el movimiento de los sistemas nubosos
  useFrame((_, delta) => {
    if (material.current) material.current.uniforms.tiempo.value += delta;
  });

  return (
    <mesh>
      <sphereGeometry args={[1.012, 128, 128]} />
      <shaderMaterial
        ref={material}
        uniforms={uniformes}
        vertexShader={verticeNubes}
        fragmentShader={fragmentoNubes}
        transparent
        depthWrite={false}
      />
    </mesh>
  );
}
