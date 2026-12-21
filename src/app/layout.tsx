import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Subterráneo Nocturno",
  description: "Fanzines sobre bandas de rock",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es">
      <body className="min-h-screen bg-fondo font-sans text-texto antialiased">
        {children}
      </body>
    </html>
  );
}
