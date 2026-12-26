import Link from "next/link";
import { Suspense } from "react";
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
    <main className="flex flex-col gap-8 py-2">
      <Link href="/admin/noticias" className="inline-flex min-h-11 items-center self-start underline">
        Volver a noticias
      </Link>
      <h1 className="text-2xl font-bold">Agregar noticia</h1>
      <Suspense>
        <ContenidoNuevaNoticia />
      </Suspense>
    </main>
  );
}
