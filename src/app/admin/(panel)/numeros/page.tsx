import Image from "next/image";
import { Suspense } from "react";
import { borrarNumero } from "@/app/admin/acciones";
import { BotonLink } from "@/components/admin/boton";
import { BotonBorrar } from "@/components/admin/boton-borrar";
import { EncabezadoPanel, FilaLista, ListaPanel, ListaVacia } from "@/components/admin/piezas-panel";
import { exigirAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { fechaLarga } from "@/lib/fechas";

async function ListaNumeros() {
  await exigirAdmin();
  const numeros = await db.numero.findMany({ orderBy: { numero: "desc" } });

  if (numeros.length === 0) {
    return (
      <ListaVacia
        texto="Todavía no hay números."
        href="/admin/numeros/nuevo"
        textoBoton="Agregar el primero"
      />
    );
  }

  return (
    <ListaPanel>
      {numeros.map((numero) => (
        <FilaLista
          key={numero.id}
          miniatura={
            <Image
              src={numero.portadaUrl}
              alt=""
              width={80}
              height={112}
              className="h-28 w-20 rounded-sm bg-black object-cover"
            />
          }
          titulo={`#${numero.numero} · ${numero.titulo}`}
          acciones={
            <BotonLink href={`/admin/numeros/${numero.id}/editar`} aria-label={`Editar el número ${numero.numero}`}>
              Editar
            </BotonLink>
          }
          borrar={
            <BotonBorrar
              id={numero.id}
              accion={borrarNumero}
              textoBoton="Borrar"
              mensajeConfirmacion={`¿Borrar el número ${numero.numero} «${numero.titulo}»? Se borran sus datos y su portada de la web. Los archivos de Google Drive y FlipHTML5 no se tocan. No se puede deshacer.`}
            />
          }
        >
          <p>{fechaLarga(numero.fecha)}</p>
        </FilaLista>
      ))}
    </ListaPanel>
  );
}

export default function PaginaNumerosAdmin() {
  return (
    <main className="flex flex-col gap-8">
      <EncabezadoPanel titulo="Números" accion={{ href: "/admin/numeros/nuevo", texto: "Agregar número" }} />
      <Suspense>
        <ListaNumeros />
      </Suspense>
    </main>
  );
}
