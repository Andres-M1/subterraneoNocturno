import Link from "next/link";
import { SeparadorMetal } from "./separador-metal";

type Props = {
  titulo: string;
  // Link opcional a la derecha, como "Ver todas".
  enlace?: { href: string; texto: string };
  nivel?: "h1" | "h2";
};

export function TituloSeccion({ titulo, enlace, nivel = "h2" }: Props) {
  const Encabezado = nivel;
  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-end justify-between gap-x-4 gap-y-1">
        <Encabezado
          className={`font-titulo uppercase leading-none tracking-wide text-texto ${
            nivel === "h1" ? "text-5xl sm:text-6xl" : "text-3xl sm:text-4xl"
          }`}
        >
          {titulo}
        </Encabezado>
        {enlace && (
          <Link
            href={enlace.href}
            className="inline-flex min-h-11 items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-acento-texto hover:underline"
          >
            {enlace.texto}
            <span aria-hidden="true">→</span>
          </Link>
        )}
      </div>
      <SeparadorMetal posicion="izquierda" />
    </div>
  );
}
