import Image from "next/image";
import Link from "next/link";
import type { IlustradorEnLista } from "@/lib/ilustradores";
import { estiloTarjeta } from "./estilos";

export function TarjetaIlustrador({ ilustrador }: { ilustrador: IlustradorEnLista }) {
  return (
    <Link
      href={`/ilustradores/${ilustrador.id}`}
      className={`${estiloTarjeta} elevable group flex h-full flex-col overflow-hidden transition duration-200 hover:-translate-y-1 hover:border-acento hover:shadow-tarjeta-activa focus-visible:border-acento`}
    >
      {/* Foto u obra entera (object-contain), sobre negro. */}
      <div className="relative aspect-square bg-fondo">
        <Image
          src={ilustrador.imagenUrl}
          alt=""
          fill
          sizes="(min-width: 1280px) 220px, (min-width: 640px) 30vw, 45vw"
          className="object-contain p-2"
        />
      </div>
      <div className="flex flex-1 flex-col gap-1 border-t border-linea p-3 sm:p-4">
        <p className="font-titulo text-xl uppercase leading-tight tracking-wide break-words">
          {ilustrador.nombre}
        </p>
        <p className="mt-auto text-xs text-apagado">{ilustrador.pais}</p>
      </div>
    </Link>
  );
}
