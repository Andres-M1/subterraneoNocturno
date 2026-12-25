import Image from "next/image";
import Link from "next/link";
import { fechaLarga } from "@/lib/fechas";
import type { NotaEnLista } from "@/lib/notas";
import { estiloEtiqueta, estiloTarjeta } from "./estilos";

// Una nota en una lista: primera página (si tiene), título, fecha y autor.
// "duenio" se muestra en las listas generales (inicio y /notas).
export function FilaNota({ nota, duenio }: { nota: NotaEnLista; duenio?: string | null }) {
  return (
    <Link
      href={`/notas/${nota.id}`}
      className={`${estiloTarjeta} flex h-full items-center gap-4 p-3 transition-colors hover:border-acento focus-visible:border-acento`}
    >
      {nota.paginasUrls[0] && (
        <Image
          src={nota.paginasUrls[0]}
          alt=""
          width={64}
          height={80}
          className="h-20 w-16 shrink-0 rounded-sm bg-fondo object-cover object-top"
        />
      )}
      <div className="flex min-w-0 flex-col gap-1">
        {duenio && (
          <p className="text-xs font-bold uppercase tracking-[0.15em] break-words text-acento-texto">
            {duenio}
          </p>
        )}
        <p className="font-titulo text-xl uppercase leading-tight tracking-wide break-words">
          {nota.titulo}
        </p>
        <p className="text-xs text-apagado">
          {fechaLarga(nota.fecha)}
          {nota.autor && ` · ${nota.autor}`}
        </p>
      </div>
    </Link>
  );
}

// Notas de un ilustrador o de una banda. Sin notas no se muestra nada.
export function NotasRelacionadas({ notas }: { notas: NotaEnLista[] }) {
  if (notas.length === 0) return null;

  return (
    <section aria-labelledby="titulo-notas" className="flex w-full flex-col gap-4">
      <h2 id="titulo-notas" className={estiloEtiqueta}>
        {notas.length === 1 ? "Nota" : "Notas"}
      </h2>
      <ul className="flex flex-col gap-3">
        {notas.map((nota) => (
          <li key={nota.id}>
            <FilaNota nota={nota} />
          </li>
        ))}
      </ul>
    </section>
  );
}
