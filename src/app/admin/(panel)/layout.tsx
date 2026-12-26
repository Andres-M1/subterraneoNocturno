import { BarraLateralPanel, BarraSuperiorPanel } from "@/components/admin/barra-panel";
import { EvitarSoltarArchivos } from "@/components/admin/evitar-soltar-archivos";

// Marco del panel: el mismo fondo y la misma barra lateral que el sitio.
// Cada página y cada acción sigue verificando la sesión por su cuenta.
export default function LayoutPanel({ children }: LayoutProps<"/admin">) {
  return (
    <div className="fondo-gastado font-texto">
      <BarraLateralPanel />
      <BarraSuperiorPanel />
      <div className="min-h-screen lg:pl-(--ancho-barra)">
        <div className="mx-auto w-full max-w-4xl px-4 py-8 sm:px-8 lg:py-12">{children}</div>
      </div>
      <EvitarSoltarArchivos />
    </div>
  );
}
