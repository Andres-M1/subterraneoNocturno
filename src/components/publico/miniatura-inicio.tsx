import Image from "next/image";
import Link from "next/link";

type Props = {
  href: string;
  imagenUrl: string;
  // Proporción de la caja: portadas verticales o imágenes cuadradas.
  forma: "portada" | "cuadrada";
  titulo: string;
  detalle?: string;
  // Texto chico en turquesa arriba del título (por ejemplo, "#24" o la banda).
  etiqueta?: string;
};

// Miniatura de los bloques del inicio. La imagen va entera y con sus
// colores originales (object-contain sobre negro, sin filtros).
export function MiniaturaInicio({ href, imagenUrl, forma, titulo, detalle, etiqueta }: Props) {
  return (
    <Link
      href={href}
      className="group flex h-full flex-col gap-2 rounded-sm transition-colors focus-visible:outline-offset-4"
    >
      <div
        className={`relative overflow-hidden rounded-sm border border-linea bg-fondo transition-colors group-hover:border-acento ${
          forma === "portada" ? "aspect-[5/7]" : "aspect-square"
        }`}
      >
        <Image
          src={imagenUrl}
          alt=""
          fill
          sizes="(min-width: 1280px) 140px, (min-width: 768px) 20vw, 42vw"
          className="object-contain"
        />
      </div>
      <div className="flex min-w-0 flex-col gap-0.5">
        {etiqueta && (
          <p className="truncate text-xs font-bold uppercase tracking-[0.1em] text-acento-texto">
            {etiqueta}
          </p>
        )}
        <p className="line-clamp-2 text-sm uppercase leading-snug tracking-wide break-words">
          {titulo}
        </p>
        {detalle && <p className="truncate text-xs text-apagado">{detalle}</p>}
      </div>
    </Link>
  );
}
