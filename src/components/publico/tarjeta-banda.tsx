import Image from "next/image";
import Link from "next/link";
import type { BandaEnLista } from "@/lib/bandas";
import { estiloTarjeta } from "./estilos";

export function TarjetaBanda({ banda }: { banda: BandaEnLista }) {
  return (
    <Link
      href={`/bandas/${banda.id}`}
      className={`${estiloTarjeta} elevable group flex h-full flex-col overflow-hidden transition duration-200 hover:-translate-y-1 hover:border-acento hover:shadow-tarjeta-activa focus-visible:border-acento`}
    >
      {/* Logo o foto entera (object-contain), sobre negro. */}
      <div className="relative aspect-square bg-fondo">
        <Image
          src={banda.imagenUrl}
          alt=""
          fill
          sizes="(min-width: 1280px) 220px, (min-width: 640px) 30vw, 45vw"
          className="object-contain p-2"
        />
      </div>
      <div className="flex flex-1 flex-col gap-1 border-t border-linea p-3 sm:p-4">
        <p className="font-titulo text-xl uppercase leading-tight tracking-wide break-words">
          {banda.nombre}
        </p>
        <p className="mt-auto text-xs text-apagado">
          {banda.genero} · {banda.pais}
        </p>
      </div>
    </Link>
  );
}
