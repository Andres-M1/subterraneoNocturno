import Image from "next/image";
import Link from "next/link";
import { mesYAnio } from "@/lib/fechas";
import type { NumeroPublico } from "@/lib/numeros";
import { estiloTarjeta } from "./estilos";

type Props = {
  numero: Pick<NumeroPublico, "id" | "numero" | "titulo" | "fecha" | "portadaUrl">;
};

export function TarjetaNumero({ numero }: Props) {
  return (
    <Link
      href={`/numeros/${numero.id}`}
      className={`${estiloTarjeta} elevable group flex h-full flex-col overflow-hidden transition duration-200 hover:-translate-y-1 hover:border-acento hover:shadow-tarjeta-activa focus-visible:border-acento`}
    >
      {/* Caja de proporción fija: la portada entra entera (object-contain),
          sea vertical o cuadrada; lo que sobra queda en negro. */}
      <div className="relative aspect-[5/7] bg-fondo">
        <Image
          src={numero.portadaUrl}
          alt=""
          fill
          sizes="(min-width: 1280px) 240px, (min-width: 640px) 30vw, 45vw"
          className="object-contain"
        />
      </div>
      <div className="flex flex-1 flex-col gap-1 border-t border-linea p-3 sm:p-4">
        <p className="text-sm font-bold text-acento-texto">#{numero.numero}</p>
        <p className="text-sm uppercase leading-snug tracking-wide">{numero.titulo}</p>
        <p className="mt-auto pt-1 text-xs text-apagado">{mesYAnio(numero.fecha)}</p>
      </div>
    </Link>
  );
}
