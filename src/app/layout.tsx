import type { Metadata } from "next";
import { Anton, JetBrains_Mono } from "next/font/google";
import { ProveedorTema } from "@/components/publico/tema-actual";
import { ICONO_POR_TEMA } from "@/lib/imagenes-tema";
import { obtenerTema } from "@/lib/tema";
import "./globals.css";

// next/font descarga las fuentes al compilar y las sirve desde nuestro
// dominio: el navegador no se conecta a Google.
const anton = Anton({
  weight: "400",
  subsets: ["latin"],
  variable: "--fuente-anton",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--fuente-jetbrains",
});

export async function generateMetadata(): Promise<Metadata> {
  const { ico, png } = ICONO_POR_TEMA[await obtenerTema()];
  return {
    title: "Subterráneo Nocturno",
    description: "Fanzines sobre bandas de rock",
    icons: {
      icon: [
        { url: ico.src, sizes: "16x16 32x32 48x48", type: "image/x-icon" },
        { url: png.src, sizes: "192x192", type: "image/png" },
      ],
    },
  };
}

export default async function RootLayout({ children }: LayoutProps<"/">) {
  // El tema ya viene puesto en el HTML: no se ve el otro color al cargar.
  const tema = await obtenerTema();

  return (
    <html lang="es" data-tema={tema} className={`${anton.variable} ${jetbrainsMono.variable}`}>
      <body className="min-h-screen bg-fondo font-sans text-texto antialiased">
        <ProveedorTema tema={tema}>{children}</ProveedorTema>
      </body>
    </html>
  );
}
