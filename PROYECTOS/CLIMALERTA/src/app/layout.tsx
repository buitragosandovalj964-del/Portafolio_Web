import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { DESCRIPCION_SITIO, TITULO_SITIO, URL_SITIO } from "@/configuracion/sitio";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL(URL_SITIO),
  title: TITULO_SITIO,
  description: DESCRIPCION_SITIO,
  openGraph: { title: TITULO_SITIO, description: DESCRIPCION_SITIO, type: "website", locale: "es_ES" },
  twitter: { card: "summary_large_image", title: TITULO_SITIO, description: DESCRIPCION_SITIO },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="es"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
