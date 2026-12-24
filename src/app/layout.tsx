import type { Metadata } from "next";
import { Anton, JetBrains_Mono } from "next/font/google";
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

export const metadata: Metadata = {
  title: "Subterráneo Nocturno",
  description: "Fanzines sobre bandas de rock",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es" className={`${anton.variable} ${jetbrainsMono.variable}`}>
      <body className="min-h-screen bg-fondo font-sans text-texto antialiased">
        {children}
      </body>
    </html>
  );
}
