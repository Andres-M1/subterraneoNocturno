import { Suspense } from "react";
import { BotonLink } from "@/components/admin/boton";
import { BotonBorrar } from "@/components/admin/boton-borrar";
import { estiloTarjeta } from "@/components/admin/estilos-panel";
import { EncabezadoPanel, FilaLista, ListaPanel } from "@/components/admin/piezas-panel";
import { IconoMenu } from "@/components/publico/iconos-menu";
import { exigirAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { fechaYHoraArgentina } from "@/lib/fechas";
import { comienzoDelMensaje } from "@/lib/mensajes";
import { borrarMensaje } from "./acciones";

async function ListaMensajes() {
  await exigirAdmin();
  const mensajes = await db.mensaje.findMany({
    orderBy: { creadoEn: "desc" },
    select: { id: true, nombre: true, apellido: true, pais: true, texto: true, leido: true, creadoEn: true },
  });

  if (mensajes.length === 0) {
    return (
      <div className={`${estiloTarjeta} p-6`}>
        <p className="text-texto">Todavía no llegó ningún mensaje.</p>
      </div>
    );
  }

  return (
    <ListaPanel>
      {mensajes.map((mensaje) => {
        const remitente = `${mensaje.nombre} ${mensaje.apellido}`;
        return (
          <FilaLista
            key={mensaje.id}
            resaltada={!mensaje.leido}
            miniatura={
              <span
                aria-hidden="true"
                className={`flex h-14 w-14 items-center justify-center rounded-sm border ${
                  mensaje.leido ? "border-linea-fuerte text-apagado" : "border-acento text-acento-texto"
                }`}
              >
                <IconoMenu nombre="contacto" className="h-7 w-7" />
              </span>
            }
            titulo={
              <span className="flex flex-wrap items-center gap-2">
                {!mensaje.leido && (
                  <span className="rounded-sm bg-acento px-2 text-xs font-bold uppercase tracking-wider text-sobre-acento">
                    Nuevo
                  </span>
                )}
                <span className={mensaje.leido ? "font-normal" : ""}>{remitente}</span>
              </span>
            }
            acciones={
              <BotonLink
                href={`/admin/mensajes/${mensaje.id}`}
                variante={mensaje.leido ? "secundario" : "principal"}
                aria-label={`Abrir el mensaje de ${remitente}`}
              >
                Abrir
              </BotonLink>
            }
            borrar={
              <BotonBorrar
                id={mensaje.id}
                accion={borrarMensaje}
                textoBoton="Borrar"
                mensajeConfirmacion={`¿Borrar el mensaje de ${remitente}? No se puede deshacer.`}
              />
            }
          >
            <p>
              {mensaje.pais} · {fechaYHoraArgentina(mensaje.creadoEn)}
            </p>
            <p className={`break-words ${mensaje.leido ? "" : "text-texto"}`}>{comienzoDelMensaje(mensaje.texto)}</p>
          </FilaLista>
        );
      })}
    </ListaPanel>
  );
}

export default function PaginaMensajesAdmin() {
  return (
    <main className="flex flex-col gap-8">
      <EncabezadoPanel titulo="Mensajes">
        Los que llegan desde la página Contacto. Los nuevos aparecen primero y con el borde resaltado.
      </EncabezadoPanel>
      <Suspense>
        <ListaMensajes />
      </Suspense>
    </main>
  );
}
