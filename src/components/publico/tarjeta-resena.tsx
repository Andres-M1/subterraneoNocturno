import Image from "next/image";
import Link from "next/link";
import type { ResenaEnLista } from "@/lib/resenas";
import { estiloTarjeta } from "./estilos";

export function TarjetaResena({ resena }: { resena: ResenaEnLista }) {
  return (
    <Link
      href={`/resenas/${resena.id}`}
      className={`${estiloTarjeta} elevable group flex h-full flex-col overflow-hidden transition duration-200 hover:-translate-y-1 hover:border-acento hover:shadow-tarjeta-activa focus-visible:border-acento`}
    >
      {/* Imagen entera (object-contain), sobre negro. */}
      <div className="relative aspect-square bg-fondo">
        <Image
          src={resena.imagenUrl}
          alt=""
          fill
          sizes="(min-width: 1280px) 220px, (min-width: 640px) 30vw, 45vw"
          className="object-contain"
        />
      </div>
      <div className="flex flex-1 flex-col gap-1 border-t border-linea p-3 sm:p-4">
        <p className="text-sm font-bold uppercase tracking-wide break-words text-acento-texto">
          {resena.banda}
        </p>
        <p className="font-titulo text-xl uppercase leading-tight tracking-wide break-words">
          {resena.disco}
        </p>
        <p className="mt-auto pt-1 text-xs text-apagado">
          {resena.anio} · {resena.pais}
        </p>
      </div>
    </Link>
  );
}
