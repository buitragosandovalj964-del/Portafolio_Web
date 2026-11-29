import type { Metadata } from "next";
import { PanelPrincipal } from "@/componentes/PanelPrincipal";

export const metadata: Metadata = {
  title: "Monitor en vivo — ClimaAlerta",
  description: "Globo 3D con sismos, incendios, tormentas y volcanes activos, historial y alertas por zona.",
};

export default function PaginaMonitor() {
  return (
    <main>
      <PanelPrincipal />
    </main>
  );
}
