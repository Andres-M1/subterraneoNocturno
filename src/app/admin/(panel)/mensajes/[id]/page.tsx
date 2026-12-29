import { notFound } from "next/navigation";
import { Suspense } from "react";
import { BotonBorrar } from "@/components/admin/boton-borrar";
import { BotonCopiarMail } from "@/components/admin/boton-copiar-mail";
import { estiloBoton } from "@/components/admin/boton";
import { BotonNoLeido } from "@/components/admin/boton-no-leido";
import { estiloTarjeta } from "@/components/admin/estilos-panel";
import { MarcarLeidoAlAbrir } from "@/components/admin/marcar-leido-al-abrir";
import { EncabezadoPanel } from "@/components/admin/piezas-panel";
import { exigirAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { fechaYHoraArgentina } from "@/lib/fechas";
import { esquemaIdNumero, esquemaMensaje } from "@/lib/validaciones";
import { borrarMensaje, marcarNoLeido } from "../acciones";

const ASUNTO_RESPUESTA = "Re: tu mensaje a Subterráneo Nocturno";

// El mail ya se validó al guardarse; se vuelve a revisar antes de armar el
// link, por las dudas. Si no pasa, no se muestra "Responder".
function linkResponder(email: string) {
  if (!esquemaMensaje.shape.email.safeParse(email).success) return null;
  return `mailto:${email}?subject=${encodeURIComponent(ASUNTO_RESPUESTA)}`;
}

async function ContenidoMensaje({ params }: PageProps<"/admin/mensajes/[id]">) {
  await exigirAdmin();
  const id = esquemaIdNumero.safeParse((await params).id);
  if (!id.success) notFound();

  const mensaje = await db.mensaje.findUnique({ where: { id: id.data } });
  if (!mensaje) notFound();

  const remitente = `${mensaje.nombre} ${mensaje.apellido}`;
  const responder = linkResponder(mensaje.email);

  return (
    <>
      <MarcarLeidoAlAbrir id={mensaje.id} />
      <EncabezadoPanel titulo={`Mensaje de ${remitente}`} volver={{ href: "/admin/mensajes", texto: "Volver a mensajes" }} />

      <article className={`${estiloTarjeta} flex flex-col gap-6 p-4 sm:p-8`}>
        <dl className="grid gap-x-6 gap-y-3 sm:grid-cols-[auto_1fr]">
          <dt className="font-semibold text-apagado">Nombre</dt>
          <dd className="break-words text-texto">{remitente}</dd>
          <dt className="font-semibold text-apagado">País</dt>
          <dd className="break-words text-texto">{mensaje.pais}</dd>
          <dt className="font-semibold text-apagado">Llegó el</dt>
          <dd className="text-texto">{fechaYHoraArgentina(mensaje.creadoEn)}</dd>
          <dt className="font-semibold text-apagado">Mail</dt>
          <dd className="flex flex-wrap items-center gap-3">
            <span className="break-all font-bold text-texto select-all">{mensaje.email}</span>
            <BotonCopiarMail email={mensaje.email} />
          </dd>
        </dl>

        <div aria-hidden="true" className="h-px bg-linea" />

        {/* Siempre como texto: React escapa todo, nunca se interpreta como HTML. */}
        <p className="whitespace-pre-wrap break-words leading-relaxed text-texto">{mensaje.texto}</p>
      </article>

      <div className="flex flex-wrap items-start gap-3">
        {responder && (
          <a href={responder} className={estiloBoton("principal")}>
            Responder
          </a>
        )}
        <BotonNoLeido id={mensaje.id} accion={marcarNoLeido} />
        <div className="ml-auto border-l border-linea-fuerte pl-3">
          <BotonBorrar
            id={mensaje.id}
            accion={borrarMensaje}
            textoBoton="Borrar"
            mensajeConfirmacion={`¿Borrar el mensaje de ${remitente}? No se puede deshacer.`}
          />
        </div>
      </div>
      {responder && (
        <p className="text-sm text-apagado">
          «Responder» abre tu programa de correo. Si no se abre nada, copiá el mail y escribile desde tu correo
          de siempre.
        </p>
      )}
    </>
  );
}

export default function PaginaMensajeAdmin(props: PageProps<"/admin/mensajes/[id]">) {
  return (
    <main className="flex flex-col gap-8">
      <Suspense>
        <ContenidoMensaje {...props} />
      </Suspense>
    </main>
  );
}
