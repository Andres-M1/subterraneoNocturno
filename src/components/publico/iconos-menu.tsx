// Íconos de línea del menú (SVG propios, sin librerías). Para una sección
// nueva, agregá su dibujo acá y usá su nombre en MENU_PRINCIPAL (src/lib/sitio.ts).
const DIBUJOS = {
  // Portal / entrada
  inicio: <path d="M4 20V10l8-6 8 6v10M9 20v-6h6v6" />,
  // Pila de ediciones
  ediciones: (
    <>
      <rect x="6" y="3" width="12" height="16" rx="1" />
      <path d="M9 7h6M9 10h6M9 13h4M3 7v14h12" />
    </>
  ),
  // Entrada de recital
  agenda: (
    <>
      <path d="M3 6h18v4a2 2 0 0 0 0 4v4H3v-4a2 2 0 0 0 0-4Z" />
      <path d="M15 6v12" strokeDasharray="2 2" />
    </>
  ),
  // Micrófono
  bandas: (
    <>
      <rect x="9" y="3" width="6" height="11" rx="3" />
      <path d="M6 11a6 6 0 0 0 12 0M12 17v4M9 21h6" />
    </>
  ),
  // Disco de vinilo
  resenas: (
    <>
      <circle cx="12" cy="12" r="9" />
      <circle cx="12" cy="12" r="2.5" />
      <path d="M12 6.5a5.5 5.5 0 0 1 5.5 5.5" />
    </>
  ),
  // Pincel
  ilustradores: (
    <>
      <path d="M20 4 11 13" />
      <path d="M11 13c-1.7-.5-3.6.2-4.4 1.9-.7 1.6-.6 3.3-2.6 4.6 2.7.8 5.6.5 7.3-1.2 1.3-1.3 1.4-3.1-.3-5.3Z" />
    </>
  ),
  // Altavoz / amplificador
  sobre: (
    <>
      <rect x="5" y="3" width="14" height="18" rx="1" />
      <circle cx="12" cy="14" r="3.5" />
      <path d="M9 7h6" />
    </>
  ),
  // Sobre de carta
  contacto: (
    <>
      <rect x="3" y="5" width="18" height="14" rx="1" />
      <path d="m3 6 9 7 9-7" />
    </>
  ),
  // Diario
  noticias: (
    <>
      <path d="M4 5h13v14H6a2 2 0 0 1-2-2Z" />
      <path d="M17 9h3v8a2 2 0 0 1-2 2M7 9h7M7 12h7M7 15h4" />
    </>
  ),
  // Hoja escrita (notas)
  notas: (
    <>
      <path d="M6 3h9l4 4v14H6Z" />
      <path d="M15 3v4h4M9 11h7M9 14h7M9 17h4" />
    </>
  ),
  // Panel: "Apariencia" (gota de pintura, media llena)
  apariencia: (
    <>
      <path d="M12 3s6.5 6.6 6.5 11.2a6.5 6.5 0 0 1-13 0C5.5 9.6 12 3 12 3Z" />
      <path d="M12 3v17.7M12 10l4.4-.6M12 14h6.4M12 18l5-.6" />
    </>
  ),
  // Panel: "Agregar"
  agregar: <path d="M12 5v14M5 12h14" />,
  // Panel: "Ver el sitio" (ojo)
  verSitio: (
    <>
      <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" />
      <circle cx="12" cy="12" r="3" />
    </>
  ),
  // Panel: "Cerrar sesión" (puerta con flecha)
  salir: (
    <>
      <path d="M14 4H5v16h9" />
      <path d="M10 12h11M17 8l4 4-4 4" />
    </>
  ),
  // Para secciones nuevas sin dibujo propio
  generico: <path d="M12 3 21 12 12 21 3 12Z" />,
};

export type NombreIcono = keyof typeof DIBUJOS;

// className cambia el tamaño (por ejemplo, más grande en los accesos del panel).
export function IconoMenu({
  nombre,
  className = "h-5 w-5",
}: {
  nombre: NombreIcono;
  className?: string;
}) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className={`shrink-0 ${className}`}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {DIBUJOS[nombre]}
    </svg>
  );
}
