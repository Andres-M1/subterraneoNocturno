"use client";

import Image from "next/image";
import Link from "next/link";
import { LOGO_POR_TEMA } from "@/lib/imagenes-tema";
import { useTema } from "./tema-actual";

type Props = {
  // "imagen": el logo del tema en uso (barra lateral, menú del celular, login).
  // "texto": el nombre en letras, para lugares chicos donde el logo no se leería.
  variante?: "imagen" | "texto";
  // Ancho del logo en imagen (clases de Tailwind).
  className?: string;
  // Sin link al inicio (por ejemplo, en el login del panel).
  sinLink?: boolean;
};

export function Logo({ variante = "imagen", className = "w-44", sinLink = false }: Props) {
  const tema = useTema();
  const contenido =
    variante === "imagen" ? (
      // Importada: Next conoce su tamaño real y la sirve achicada en WebP.
      <Image
        src={LOGO_POR_TEMA[tema]}
        alt="Subterráneo Nocturno Zine"
        sizes="(min-width: 1024px) 200px, 176px"
        className={`h-auto ${className}`}
      />
    ) : (
      <span className="inline-flex flex-col items-center font-titulo uppercase leading-[0.9] text-texto">
        <span className="text-xl">Subterráneo</span>
        <span className="text-xl">Nocturno</span>
        <span className="mt-1 flex w-full items-center gap-2 font-texto text-[0.6rem] font-bold tracking-[0.4em] text-acento-texto">
          <span aria-hidden="true" className="h-px flex-1 bg-acento" />
          Zine
          <span aria-hidden="true" className="h-px flex-1 bg-acento" />
        </span>
      </span>
    );

  if (sinLink) return contenido;
  return (
    <Link href="/" aria-label="Subterráneo Nocturno, ir al inicio" className="inline-flex">
      {contenido}
    </Link>
  );
}
