// Flecha decorativa de los botones (la lee el texto del botón, no el lector).
export function FlechaAcento() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className="h-4 w-4 shrink-0 text-acento"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
    >
      <path d="M4 12h15M13 6l6 6-6 6" />
    </svg>
  );
}
