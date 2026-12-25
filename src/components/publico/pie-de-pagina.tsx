import { NOMBRE_SITIO } from "@/lib/sitio";

// Pie de una sola línea. El menú y los links están en la barra lateral.
export function PieDePagina() {
  return (
    <footer className="border-t border-linea px-4 py-5 sm:px-8">
      <p className="text-xs tracking-[0.1em] text-apagado">
        © {NOMBRE_SITIO} Zine
      </p>
    </footer>
  );
}
