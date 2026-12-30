// Separador decorativo: línea que se desvanece y un emblema angular en el color de acento.
// "centro" lo pone en el medio; "izquierda", al principio (bajo los títulos).
export function SeparadorMetal({ posicion = "centro" }: { posicion?: "centro" | "izquierda" }) {
  const emblema = (
    <svg aria-hidden="true" viewBox="0 0 64 16" className="h-4 w-16 shrink-0 text-acento">
      {/* puntas hacia afuera */}
      <path d="M0 8 14 5v6Z M64 8 50 5v6Z" fill="currentColor" opacity="0.7" />
      {/* rombo central con su contorno */}
      <path d="M32 1 39 8 32 15 25 8Z" fill="currentColor" />
      <path d="M32 -2 42 8 32 18 22 8Z" fill="none" stroke="currentColor" strokeWidth="1" opacity="0.5" />
    </svg>
  );
  const lineaIzquierda = <span className="h-px flex-1 bg-linear-to-r from-transparent to-linea-fuerte" />;
  const lineaDerecha = <span className="h-px flex-1 bg-linear-to-r from-linea-fuerte to-transparent" />;

  return (
    <div aria-hidden="true" className="flex items-center gap-2">
      {posicion === "centro" && lineaIzquierda}
      {emblema}
      {lineaDerecha}
    </div>
  );
}
