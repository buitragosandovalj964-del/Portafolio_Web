import type { MetadataRoute } from "next";
import { URL_SITIO } from "@/configuracion/sitio";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: URL_SITIO, changeFrequency: "weekly", priority: 1 },
    { url: `${URL_SITIO}/monitor`, changeFrequency: "hourly", priority: 0.9 },
  ];
}
