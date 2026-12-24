import Link from "next/link";

type Props = {
  titulo: string;
  // Link opcional a la derecha, como "Ver todas".
  enlace?: { href: string; texto: string };
  nivel?: "h1" | "h2";
};

export function TituloSeccion({ titulo, enlace, nivel = "h2" }: Props) {
  const Encabezado = nivel;
  return (
    <div className="flex items-end justify-between gap-4 border-b border-linea pb-3">
      <Encabezado className="text-sm uppercase tracking-[0.2em] text-texto">
        {titulo}
      </Encabezado>
      {enlace && (
        <Link
          href={enlace.href}
          className="inline-flex min-h-11 items-end text-xs uppercase tracking-[0.2em] text-acento-texto hover:underline"
        >
          {enlace.texto}
        </Link>
      )}
    </div>
  );
}
