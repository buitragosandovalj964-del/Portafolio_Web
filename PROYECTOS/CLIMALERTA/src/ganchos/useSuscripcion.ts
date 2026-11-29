"use client";

import { useState } from "react";

interface DatosFormulario {
  correo: string;
  latitud: number;
  longitud: number;
  radioKm: number;
  magnitudMinima: number;
}

export function useSuscripcion() {
  const [estado, setEstado] = useState<"inactivo" | "enviando" | "exito" | "error">("inactivo");

  async function suscribir(datos: DatosFormulario) {
    setEstado("enviando");
    try {
      const respuesta = await fetch("/api/suscripciones", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(datos),
      });
      setEstado(respuesta.ok ? "exito" : "error");
    } catch {
      setEstado("error");
    }
  }

  return { estado, suscribir };
}
