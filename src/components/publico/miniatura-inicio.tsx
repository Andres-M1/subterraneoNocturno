import Image from "next/image";
import Link from "next/link";

export type DatosMiniatura = {
  id: string;
  href: string;
  imagenUrl: string;
  titulo: string;
  detalle?: string;
  // Texto chico en el color de acento arriba del título (por ejemplo, "#24" o la banda).
  etiqueta?: string;
};

type Forma = "portada" | "cuadrada";

// Columnas según la cantidad, para que siempre ocupen todo el ancho del
// bloque. Con 4, una sola fila si el bloque es ancho y dos filas de 2 si es
// angosto (en el celular, en una fila no se leerían).
const COLUMNAS_POR_CANTIDAD: Record<number, string> = {
  2: "grid-cols-2",
  3: "grid-cols-3",
  4: "grid-cols-2 @xl:grid-cols-4",
};

// Miniaturas de un bloque del inicio. Con un solo elemento: imagen grande a
// un lado y datos al otro. Las imágenes van enteras y con sus colores
// originales (object-contain sobre negro, sin filtros).
export function MiniaturasInicio({ elementos, forma }: { elementos: DatosMiniatura[]; forma: Forma }) {
  const [unico] = elementos;
  if (elementos.length === 1 && unico) {
    return (
      <Link
        href={unico.href}
        className="group grid grid-cols-2 items-center gap-4 @xl:grid-cols-[minmax(0,18rem)_1fr]"
      >
        {/* Con su proporción real (horizontal o vertical), sin caja fija ni franjas. */}
        <Image
          src={unico.imagenUrl}
          alt=""
          width={400}
          height={forma === "portada" ? 560 : 400}
          sizes="(min-width: 1280px) 220px, (min-width: 768px) 25vw, 45vw"
          className="h-auto max-h-80 w-auto max-w-full justify-self-center rounded-sm border border-linea transition-colors group-hover:border-acento"
        />
        <Datos elemento={unico} grande />
      </Link>
    );
  }

  return (
    <ul className={`grid gap-3 ${COLUMNAS_POR_CANTIDAD[elementos.length] ?? COLUMNAS_POR_CANTIDAD[4]}`}>
      {elementos.map((elemento) => (
        <li key={elemento.id}>
          <Link href={elemento.href} className="group flex h-full flex-col gap-2">
            <CajaImagen
              elemento={elemento}
              forma={forma}
              sizes="(min-width: 1280px) 160px, (min-width: 768px) 20vw, 42vw"
            />
            <Datos elemento={elemento} />
          </Link>
        </li>
      ))}
    </ul>
  );
}

function CajaImagen({ elemento, forma, sizes }: { elemento: DatosMiniatura; forma: Forma; sizes: string }) {
  return (
    <div
      className={`relative overflow-hidden rounded-sm border border-linea bg-fondo transition-colors group-hover:border-acento ${
        forma === "portada" ? "aspect-[5/7]" : "aspect-square"
      }`}
    >
      <Image src={elemento.imagenUrl} alt="" fill sizes={sizes} className="object-contain" />
    </div>
  );
}

function Datos({ elemento, grande = false }: { elemento: DatosMiniatura; grande?: boolean }) {
  return (
    <div className="flex min-w-0 flex-col gap-1">
      {elemento.etiqueta && (
        <p className="text-xs font-bold uppercase tracking-[0.1em] break-words text-acento-texto">
          {elemento.etiqueta}
        </p>
      )}
      <p
        className={
          grande
            ? "font-titulo text-2xl uppercase leading-tight tracking-wide break-words group-hover:text-acento-texto"
            : "line-clamp-3 text-sm uppercase leading-snug tracking-wide break-words group-hover:text-acento-texto"
        }
      >
        {elemento.titulo}
      </p>
      {/* Sin cortar: si no entra (por ejemplo, el género de una banda), pasa a otra línea. */}
      {elemento.detalle && (
        <p className="text-xs leading-snug break-words text-apagado">{elemento.detalle}</p>
      )}
    </div>
  );
}
