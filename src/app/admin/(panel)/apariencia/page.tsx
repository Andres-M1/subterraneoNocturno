import { Suspense } from "react";
import { EncabezadoPanel } from "@/components/admin/piezas-panel";
import { SelectorTema } from "@/components/admin/selector-tema";
import { exigirAdmin } from "@/lib/auth";
import { obtenerTema } from "@/lib/tema";

async function Temas() {
  await exigirAdmin();
  return <SelectorTema temaEnUso={await obtenerTema()} />;
}

export default function PaginaApariencia() {
  return (
    <main className="flex flex-col gap-8">
      <EncabezadoPanel titulo="Apariencia">
        Elegí los colores del sitio. El cambio lo ven todos los visitantes, y también cambia este panel.
        Las portadas, los flyers y las fotos quedan igual.
      </EncabezadoPanel>
      <Suspense>
        <Temas />
      </Suspense>
    </main>
  );
}
