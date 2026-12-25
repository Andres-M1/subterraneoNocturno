import Link from "next/link";

type Props = { tamano?: "grande" | "chico" };

// Logo de texto: se reemplaza acá cuando haya un logo en imagen.
export function Logo({ tamano = "grande" }: Props) {
  const esGrande = tamano === "grande";
  return (
    <Link
      href="/"
      aria-label="Subterráneo Nocturno, ir al inicio"
      className="inline-flex flex-col items-center font-titulo uppercase leading-[0.9] text-texto"
    >
      <span className={esGrande ? "text-[clamp(1.85rem,2.6vw,2.6rem)]" : "text-xl"}>Subterráneo</span>
      <span className={esGrande ? "text-[clamp(1.85rem,2.6vw,2.6rem)]" : "text-xl"}>Nocturno</span>
      <span
        className={`mt-1 flex w-full items-center gap-2 font-texto font-bold text-acento-texto ${
          esGrande ? "text-base tracking-[0.5em]" : "text-[0.6rem] tracking-[0.4em]"
        }`}
      >
        <span aria-hidden="true" className="h-px flex-1 bg-acento" />
        Zine
        <span aria-hidden="true" className="h-px flex-1 bg-acento" />
      </span>
    </Link>
  );
}
