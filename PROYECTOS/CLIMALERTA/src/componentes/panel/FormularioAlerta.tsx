"use client";

import { useState, type FormEvent } from "react";
import type { EventoClimatico } from "@/dominio/tipos";
import { useSuscripcion } from "@/ganchos/useSuscripcion";

const CLASE_CAMPO =
  "w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm text-zinc-100 outline-none focus:border-sky-400/60";

export function FormularioAlerta({ eventoSeleccionado }: { eventoSeleccionado: EventoClimatico | null }) {
  const { estado, suscribir } = useSuscripcion();
  const [correo, setCorreo] = useState("");
  const [radioKm, setRadioKm] = useState(500);
  const [magnitudMinima, setMagnitudMinima] = useState(5);
  const [ubicacion, setUbicacion] = useState<{ latitud: number; longitud: number } | null>(null);

  const punto = ubicacion ?? (eventoSeleccionado && { latitud: eventoSeleccionado.latitud, longitud: eventoSeleccionado.longitud });

  function usarMiUbicacion() {
    navigator.geolocation.getCurrentPosition((posicion) =>
      setUbicacion({ latitud: posicion.coords.latitude, longitud: posicion.coords.longitude }),
    );
  }

  function alEnviar(evento: FormEvent) {
    evento.preventDefault();
    if (!punto) return;
    suscribir({ correo, ...punto, radioKm, magnitudMinima });
  }

  return (
    <form onSubmit={alEnviar} className="space-y-3 text-sm">
      <p className="text-zinc-400">Recibe una alerta cuando ocurra un evento cerca de un punto que te importa.</p>

      <div className="flex items-center gap-2">
        <button type="button" onClick={usarMiUbicacion} className="rounded-lg border border-white/10 px-3 py-1.5 text-xs text-zinc-200 hover:bg-white/10">
          📍 Usar mi ubicación
        </button>
        <span className="text-xs text-zinc-500">
          {punto ? `${punto.latitud.toFixed(2)}, ${punto.longitud.toFixed(2)}` : "o selecciona un evento en el globo"}
        </span>
      </div>

      <input type="email" required placeholder="tu@correo.com" value={correo} onChange={(e) => setCorreo(e.target.value)} className={CLASE_CAMPO} />

      <label className="block text-xs text-zinc-400">
        Radio: {radioKm} km
        <input type="range" min={50} max={5000} step={50} value={radioKm} onChange={(e) => setRadioKm(Number(e.target.value))} className="w-full accent-sky-400" />
      </label>
      <label className="block text-xs text-zinc-400">
        Magnitud mínima (sismos): {magnitudMinima.toFixed(1)}
        <input type="range" min={3} max={8} step={0.5} value={magnitudMinima} onChange={(e) => setMagnitudMinima(Number(e.target.value))} className="w-full accent-sky-400" />
      </label>

      <button
        type="submit"
        disabled={!punto || estado === "enviando"}
        className="w-full rounded-lg bg-sky-500 px-3 py-2 font-medium text-white transition hover:bg-sky-400 disabled:opacity-40"
      >
        {estado === "enviando" ? "Guardando…" : "Activar alerta"}
      </button>
      {estado === "exito" && <p className="text-emerald-400">¡Listo! Tu alerta quedó registrada.</p>}
      {estado === "error" && <p className="text-red-400">No se pudo guardar. Revisa los datos e inténtalo de nuevo.</p>}
    </form>
  );
}
