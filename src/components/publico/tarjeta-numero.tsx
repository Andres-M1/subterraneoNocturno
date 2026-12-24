import Image from "next/image";
import Link from "next/link";
import { mesYAnio } from "@/lib/fechas";
import type { NumeroPublico } from "@/lib/numeros";

type Props = {
  numero: Pick<NumeroPublico, "id" | "numero" | "titulo" | "fecha" | "portadaUrl">;
};

export function TarjetaNumero({ numero }: Props) {
  return (
    <Link href={`/numeros/${numero.id}`} className="group flex flex-col gap-3">
      <Image
        src={numero.portadaUrl}
        alt=""
        width={300}
        height={420}
        sizes="(min-width: 1280px) 240px, (min-width: 640px) 30vw, 45vw"
        className="aspect-[5/7] h-auto w-full border border-linea object-cover transition-colors group-hover:border-acento"
      />
      <div className="flex flex-col gap-1">
        <p className="text-sm font-bold text-acento-texto">#{numero.numero}</p>
        <p className="text-sm uppercase leading-snug tracking-wide group-hover:underline">
          {numero.titulo}
        </p>
        <p className="text-xs text-apagado">{mesYAnio(numero.fecha)}</p>
      </div>
    </Link>
  );
}
