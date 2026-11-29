"use client";

import { useEffect, useState } from "react";
import { rutaPublica } from "@/configuracion/entorno";
import type { Pais, PuntoGeografico } from "@/dominio/paises";

interface CaracteristicaPais {
  properties: {
    NAME_ES?: string;
    NAME: string;
    ADM0_A3: string;
    LABEL_X: number;
    LABEL_Y: number;
    LABELRANK: number;
  };
  geometry: {
    type: "Polygon" | "MultiPolygon";
    coordinates: PuntoGeografico[][] | PuntoGeografico[][][];
  };
}

function extraerAnillos(geometria: CaracteristicaPais["geometry"]): PuntoGeografico[][] {
  return geometria.type === "Polygon"
    ? (geometria.coordinates as PuntoGeografico[][])
    : (geometria.coordinates as PuntoGeografico[][][]).flat();
}

export function usePaises() {
  const [paises, setPaises] = useState<Pais[]>([]);

  useEffect(() => {
    const controlador = new AbortController();
    fetch(rutaPublica("/datos/paises.geojson"), { signal: controlador.signal })
      .then((respuesta) => respuesta.json() as Promise<{ features: CaracteristicaPais[] }>)
      .then((datos) =>
        setPaises(
          datos.features.map((caracteristica) => ({
            nombre: caracteristica.properties.NAME_ES ?? caracteristica.properties.NAME,
            codigo: caracteristica.properties.ADM0_A3,
            latitud: caracteristica.properties.LABEL_Y,
            longitud: caracteristica.properties.LABEL_X,
            rangoEtiqueta: caracteristica.properties.LABELRANK,
            anillos: extraerAnillos(caracteristica.geometry),
          })),
        ),
      )
      .catch(() => undefined); // sin datos de países el globo sigue funcionando
    return () => controlador.abort();
  }, []);

  return paises;
}
