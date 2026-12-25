import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { borrarNumero } from "@/app/admin/acciones";
import { BotonBorrar } from "@/components/admin/boton-borrar";
import { exigirAdmin } from "@/lib/auth";
import { db } from "@/lib/db";

async function PanelAdmin() {
  await exigirAdmin();
  const numeros = await db.numero.findMany({ orderBy: { numero: "desc" } });

  return (
    <>
      <h1 className="text-2xl font-bold">Números</h1>

      <Link
        href="/admin/nuevo"
        className="inline-flex min-h-11 items-center self-start rounded bg-acento px-4 font-medium text-fondo"
      >
        Crear número
      </Link>

      {numeros.length === 0 ? (
        <p>Todavía no hay números. Creá el primero.</p>
      ) : (
        <ul className="flex flex-col gap-6">
          {numeros.map((numero) => (
            <li key={numero.id} className="flex gap-4">
              <Image
                src={numero.portadaUrl}
                alt={`Portada del número ${numero.numero}`}
                width={80}
                height={112}
                className="h-28 w-20 shrink-0 rounded object-cover"
              />
              <div className="flex min-w-0 flex-col gap-1">
                <p className="font-medium">
                  #{numero.numero} · {numero.titulo}
                </p>
                <p className="text-sm text-texto/70">
                  {numero.fecha.toISOString().slice(0, 10)}
                </p>
                <div className="flex flex-wrap items-center gap-2">
                  <Link
                    href={`/admin/${numero.id}/editar`}
                    className="inline-flex min-h-11 items-center px-2 underline"
                  >
                    Editar número {numero.numero}
                  </Link>
                  <BotonBorrar
                    id={numero.id}
                    accion={borrarNumero}
                    textoBoton={`Borrar número ${numero.numero}`}
                    mensajeConfirmacion={`¿Borrar el número ${numero.numero} «${numero.titulo}»? Se borran sus datos y su portada de la web. Los archivos de Google Drive y FlipHTML5 no se tocan. No se puede deshacer.`}
                  />
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

export default function PaginaAdmin() {
  return (
    <main className="flex flex-col gap-8 py-2">
      <Suspense>
        <PanelAdmin />
      </Suspense>
    </main>
  );
}
