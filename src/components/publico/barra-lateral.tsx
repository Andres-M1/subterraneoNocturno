import { LEMA } from "@/lib/sitio";
import { LinkInstagram } from "./link-instagram";
import { Logo } from "./logo";
import { MenuPrincipal } from "./menu-principal";
import { TextoProvisorio } from "./texto-provisorio";

// Solo en pantallas grandes: fija a la izquierda.
export function BarraLateral() {
  return (
    <aside className="fixed inset-y-0 left-0 hidden w-72 flex-col overflow-y-auto border-r border-linea lg:flex">
      <div className="flex flex-col items-center gap-5 border-b border-linea px-6 py-10 text-center">
        <Logo />
        <TextoProvisorio>
          <p className="text-xs uppercase tracking-[0.15em] text-acento-texto">{LEMA}</p>
        </TextoProvisorio>
      </div>
      <nav aria-label="Menú principal" className="px-6 py-8">
        <MenuPrincipal />
      </nav>
      <div className="mt-auto border-t border-linea px-6 py-6 empty:hidden">
        <LinkInstagram />
      </div>
    </aside>
  );
}
