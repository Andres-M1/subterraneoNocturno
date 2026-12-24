import type { ReactNode } from "react";

// Dibujos de línea propios (no son los logos de las marcas).
const ICONOS: Record<string, ReactNode> = {
  instagram: (
    <>
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.5" r="0.75" fill="currentColor" />
    </>
  ),
  // Paralelogramo
  bandcamp: <path d="M8 7h13l-5 10H3Z" />,
  // Círculo con ondas
  spotify: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M7.5 9.5c3-1 6.5-.7 9 .8M8 12.6c2.5-.7 5.3-.4 7.4.8M8.6 15.4c2-.5 4-.3 5.7.6" />
    </>
  ),
  // Pantalla con botón de reproducir
  youtube: (
    <>
      <rect x="2.5" y="5" width="19" height="14" rx="4" />
      <path d="m10 9 5 3-5 3Z" />
    </>
  ),
  // Globo
  sitioWeb: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M3 12h18M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.6-3.8-9S9.5 5.6 12 3Z" />
    </>
  ),
};

type Props = {
  nombreBanda: string;
  links: {
    instagram: string | null;
    bandcamp: string | null;
    spotify: string | null;
    youtube: string | null;
    sitioWeb: string | null;
  };
};

const ETIQUETAS: Record<keyof Props["links"], string> = {
  instagram: "Instagram",
  bandcamp: "Bandcamp",
  spotify: "Spotify",
  youtube: "YouTube",
  sitioWeb: "Sitio web",
};

// Solo aparecen los links cargados; si no hay ninguno, no se muestra nada.
export function LinksBanda({ nombreBanda, links }: Props) {
  const cargados = (Object.keys(ETIQUETAS) as (keyof Props["links"])[]).filter(
    (clave) => links[clave],
  );
  if (cargados.length === 0) return null;

  return (
    <ul className="flex flex-wrap gap-2" aria-label={`Links de ${nombreBanda}`}>
      {cargados.map((clave) => (
        <li key={clave}>
          <a
            href={links[clave]!}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-11 items-center gap-2 rounded-sm border border-linea-fuerte bg-superficie px-3 text-sm uppercase tracking-[0.12em] transition-colors hover:border-acento hover:text-acento-texto"
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              className="h-5 w-5 shrink-0"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              {ICONOS[clave]}
            </svg>
            {ETIQUETAS[clave]}
          </a>
        </li>
      ))}
    </ul>
  );
}
