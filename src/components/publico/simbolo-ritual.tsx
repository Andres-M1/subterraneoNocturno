// Símbolo geométrico decorativo, propio y muy tenue (SVG liviano, sin imágenes).
export function SimboloRitual({ className = "" }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 120 120"
      className={`pointer-events-none text-acento ${className}`}
      fill="none"
      stroke="currentColor"
      strokeWidth="0.8"
    >
      <circle cx="60" cy="60" r="56" />
      <circle cx="60" cy="60" r="48" strokeDasharray="2 4" />
      {/* Dos triángulos cruzados y un rombo al centro */}
      <path d="M60 14 100 83H20Z" />
      <path d="M60 106 20 37h80Z" />
      <path d="M60 44 76 60 60 76 44 60Z" />
      <circle cx="60" cy="60" r="3" fill="currentColor" />
      {/* Marcas cardinales */}
      <path d="M60 0v8M60 112v8M0 60h8M112 60h8" />
    </svg>
  );
}
