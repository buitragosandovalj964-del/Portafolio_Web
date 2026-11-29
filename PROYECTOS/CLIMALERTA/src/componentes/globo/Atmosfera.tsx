"use client";

import { AdditiveBlending, BackSide } from "three";
import { fragmentoAtmosfera, verticeAtmosfera } from "./shaders/shadersPlaneta";

export function Atmosfera() {
  return (
    <mesh scale={1.12}>
      <sphereGeometry args={[1, 96, 96]} />
      <shaderMaterial
        vertexShader={verticeAtmosfera}
        fragmentShader={fragmentoAtmosfera}
        blending={AdditiveBlending}
        side={BackSide}
        transparent
        depthWrite={false}
      />
    </mesh>
  );
}
