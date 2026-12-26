import { Suspense } from "react";
import { EncabezadoPanel, TarjetaFormulario } from "@/components/admin/piezas-panel";
import { FormularioNoticia } from "@/components/admin/formulario-noticia";
import { exigirAdmin } from "@/lib/auth";
import { hoyEnArgentina } from "@/lib/fechas";
import { crearNoticia } from "../acciones";

async function ContenidoNuevaNoticia() {
  await exigirAdmin();
  return (
    <FormularioNoticia
      accion={crearNoticia}
      textoBoton="Agregar noticia"
      fechaPorDefecto={hoyEnArgentina()}
    />
  );
}

export default function PaginaNuevaNoticia() {
  return (
    <main className="flex flex-col gap-8">
      <EncabezadoPanel titulo="Agregar noticia" volver={{ href: "/admin/noticias", texto: "Volver a noticias" }} />
      <TarjetaFormulario>
        <Suspense>
          <ContenidoNuevaNoticia />
        </Suspense>
      </TarjetaFormulario>
    </main>
  );
}
