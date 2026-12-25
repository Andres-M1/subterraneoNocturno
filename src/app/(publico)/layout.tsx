import { BarraLateral } from "@/components/publico/barra-lateral";
import { BarraSuperior } from "@/components/publico/barra-superior";
import { PieDePagina } from "@/components/publico/pie-de-pagina";

// Marco de la parte pública. El panel (/admin) queda afuera de este layout.
export default function LayoutPublico({ children }: LayoutProps<"/">) {
  return (
    <div className="fondo-gastado font-texto">
      <BarraLateral />
      <BarraSuperior />
      <div className="flex min-h-screen flex-col lg:pl-(--ancho-barra)">
        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-10 sm:px-8 lg:py-12">
          {children}
        </main>
        <PieDePagina />
      </div>
    </div>
  );
}
