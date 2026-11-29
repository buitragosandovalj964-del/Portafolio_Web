"use client";

import { useEffect, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import { Quaternion, Vector3 } from "three";
import { coordenadasAPosicion3D } from "@/utilidades/geografia";

const DISTANCIA_DESTINO = 1.9;
const VELOCIDAD_VUELO = 0.07;

export interface DestinoCamara {
  latitud: number;
  longitud: number;
}

interface Propiedades {
  destino: DestinoCamara | null;
  permitirZoom: boolean;
}

interface ControlesConEventos {
  addEventListener: (tipo: "start", escucha: () => void) => void;
  removeEventListener: (tipo: "start", escucha: () => void) => void;
}

/** Controles orbitales con vuelo suave (siguiendo la superficie) hacia un destino. */
export function ControlCamara({ destino, permitirZoom }: Propiedades) {
  const volando = useRef(false);
  const controles = useThree((estado) => estado.controls) as unknown as ControlesConEventos | null;

  useEffect(() => {
    volando.current = destino !== null;
  }, [destino]);

  // Si la persona arrastra el globo, se cancela el vuelo automático
  useEffect(() => {
    if (!controles) return;
    const cancelar = () => {
      volando.current = false;
    };
    controles.addEventListener("start", cancelar);
    return () => controles.removeEventListener("start", cancelar);
  }, [controles]);

  useFrame(({ camera }) => {
    if (!destino || !volando.current) return;

    const direccionActual = camera.position.clone().normalize();
    const direccionDestino = new Vector3(...coordenadasAPosicion3D(destino.latitud, destino.longitud, 1)).normalize();
    const rotacionCompleta = new Quaternion().setFromUnitVectors(direccionActual, direccionDestino);
    const rotacionParcial = new Quaternion().slerp(rotacionCompleta, VELOCIDAD_VUELO);

    const distanciaNueva = camera.position.length() + (DISTANCIA_DESTINO - camera.position.length()) * VELOCIDAD_VUELO;
    camera.position.copy(direccionActual.applyQuaternion(rotacionParcial).multiplyScalar(distanciaNueva));

    const llegoALaDireccion = direccionActual.dot(direccionDestino) > 0.9999;
    if (llegoALaDireccion && Math.abs(distanciaNueva - DISTANCIA_DESTINO) < 0.01) volando.current = false;
  });

  return (
    <OrbitControls
      makeDefault
      enablePan={false}
      minDistance={1.25}
      maxDistance={5}
      enableDamping
      enableZoom={permitirZoom}
      autoRotate={destino === null}
      autoRotateSpeed={0.35}
      rotateSpeed={0.6}
      zoomSpeed={0.7}
    />
  );
}
