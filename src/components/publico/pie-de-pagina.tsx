import Link from "next/link";
import { MENU_PRINCIPAL, NOMBRE_SITIO } from "@/lib/sitio";
import { LinkInstagram } from "./link-instagram";
import { SeparadorMetal } from "./separador-metal";
import { TextoProvisorio } from "./texto-provisorio";

export function PieDePagina() {
  return (
    <footer className="bg-linear-to-b from-transparent to-black/60 px-4 pb-10 sm:px-8">
      <div className="mb-10">
        <SeparadorMetal />
      </div>
      <div className="grid gap-10 md:grid-cols-[2fr_1fr_1fr]">
        <div className="flex max-w-md flex-col gap-4">
          <p className="font-titulo text-2xl uppercase tracking-wide text-texto">
            {NOMBRE_SITIO} <span className="text-acento">Zine</span>
          </p>
          <TextoProvisorio>
            <p className="text-sm leading-relaxed text-apagado">
              Breve descripción del zine para el pie de página. Reemplazar por el texto
              definitivo.
            </p>
          </TextoProvisorio>
        </div>

        <nav aria-label="Navegación del pie">
          <p className="mb-2 text-xs uppercase tracking-[0.2em] text-texto">Navegación</p>
          <ul>
            {MENU_PRINCIPAL.map((opcion) => (
              <li key={opcion.href}>
                <Link
                  href={opcion.href}
                  className="inline-flex min-h-11 items-center text-sm text-apagado hover:text-texto"
                >
                  {opcion.texto}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="empty:hidden">
          <LinkInstagram />
        </div>
      </div>
      <p className="mt-10 text-xs text-apagado">
        © {NOMBRE_SITIO} Zine
      </p>
    </footer>
  );
}
