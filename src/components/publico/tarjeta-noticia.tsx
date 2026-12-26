import Image from "next/image";
import Link from "next/link";
import { fechaLarga } from "@/lib/fechas";
import type { NoticiaEnLista } from "@/lib/noticias";
import { estiloTarjeta } from "./estilos";

export function TarjetaNoticia({ noticia }: { noticia: NoticiaEnLista }) {
  return (
    <Link
      href={`/noticias/${noticia.id}`}
      className={`${estiloTarjeta} elevable group flex h-full flex-col overflow-hidden transition duration-200 hover:-translate-y-1 hover:border-acento hover:shadow-tarjeta-activa focus-visible:border-acento`}
    >
      {/* Imagen entera (object-contain), sobre negro. */}
      <div className="relative aspect-square bg-fondo">
        <Image
          src={noticia.imagenUrl}
          alt=""
          fill
          sizes="(min-width: 1280px) 220px, (min-width: 640px) 30vw, 45vw"
          className="object-contain"
        />
      </div>
      <div className="flex flex-1 flex-col gap-1 border-t border-linea p-3 sm:p-4">
        <p className="text-xs font-bold uppercase tracking-[0.1em] text-acento-texto">
          <time dateTime={noticia.fecha.toISOString().slice(0, 10)}>{fechaLarga(noticia.fecha)}</time>
        </p>
        <p className="font-titulo text-xl uppercase leading-tight tracking-wide break-words">
          {noticia.titulo}
        </p>
        {noticia.texto && (
          <p className="line-clamp-3 pt-1 text-xs leading-snug break-words text-apagado">
            {noticia.texto}
          </p>
        )}
      </div>
    </Link>
  );
}

// Fila chica para el bloque del inicio: miniatura a la izquierda, fecha y título al lado.
export function FilaNoticia({ noticia }: { noticia: NoticiaEnLista }) {
  return (
    <Link
      href={`/noticias/${noticia.id}`}
      className={`${estiloTarjeta} flex h-full items-center gap-4 p-3 transition-colors hover:border-acento focus-visible:border-acento`}
    >
      <Image
        src={noticia.imagenUrl}
        alt=""
        width={80}
        height={80}
        className="h-20 w-20 shrink-0 rounded-sm bg-fondo object-contain"
      />
      <div className="flex min-w-0 flex-col gap-1">
        <p className="text-xs font-bold uppercase tracking-[0.15em] text-acento-texto">
          <time dateTime={noticia.fecha.toISOString().slice(0, 10)}>{fechaLarga(noticia.fecha)}</time>
        </p>
        <p className="font-titulo text-xl uppercase leading-tight tracking-wide break-words">
          {noticia.titulo}
        </p>
      </div>
    </Link>
  );
}
