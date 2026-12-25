import Link from "next/link";

// Invitación a sumar un recital a la agenda: lleva a Contacto.
export function CuadroSumaTuRecital({ className = "" }: { className?: string }) {
  return (
    <Link
      href="/contacto"
      className={`flex h-full min-h-40 flex-col items-center justify-center gap-2 rounded-sm border border-dashed border-acento/60 p-4 text-center transition-colors hover:border-acento hover:bg-acento/5 ${className}`}
    >
      <span aria-hidden="true" className="font-titulo text-4xl leading-none text-acento">
        +
      </span>
      <span className="text-sm font-bold uppercase tracking-[0.15em] text-texto">
        Sumá tu recital
      </span>
      <span className="text-xs leading-relaxed text-apagado">Escribinos y lo agregamos a la agenda.</span>
    </Link>
  );
}
