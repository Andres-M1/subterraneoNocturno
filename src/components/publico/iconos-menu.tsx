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
  // Para secciones nuevas sin dibujo propio
  generico: <path d="M12 3 21 12 12 21 3 12Z" />,
};

export type NombreIcono = keyof typeof DIBUJOS;

export function IconoMenu({ nombre }: { nombre: NombreIcono }) {
  return (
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
      {DIBUJOS[nombre]}
    </svg>
  );
}
