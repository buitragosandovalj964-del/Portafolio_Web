import type { NextConfig } from "next";

const modoEstatico = process.env.NEXT_PUBLIC_MODO_ESTATICO === "true";

const configuracionBase: NextConfig = {
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

/** Exportación estática para GitHub Pages (se activa solo con NEXT_PUBLIC_MODO_ESTATICO=true). */
const configuracionEstatica: NextConfig = {
  ...configuracionBase,
  output: "export",
  basePath: process.env.NEXT_PUBLIC_RUTA_BASE ?? "",
  trailingSlash: true,
  images: { unoptimized: true },
};

const nextConfig: NextConfig = modoEstatico ? configuracionEstatica : configuracionBase;

export default nextConfig;
