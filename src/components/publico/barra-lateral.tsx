import { LEMA } from "@/lib/sitio";
import { LinkInstagram } from "./link-instagram";
import { Logo } from "./logo";
import { MenuPrincipal } from "./menu-principal";
import { SeparadorMetal } from "./separador-metal";
import { TextoProvisorio } from "./texto-provisorio";

// Solo en pantallas grandes: fija a la izquierda.
export function BarraLateral() {
  return (
    <aside className="fixed inset-y-0 left-0 hidden w-72 flex-col overflow-y-auto border-r border-linea bg-linear-to-b from-superficie/80 to-fondo/60 shadow-[8px_0_30px_-20px_rgb(0_0_0/1)] lg:flex">
      <div className="flex flex-col items-center gap-6 px-6 pt-10 pb-6 text-center">
        <Logo />
        <TextoProvisorio>
          <p className="text-xs uppercase tracking-[0.15em] text-acento-texto">{LEMA}</p>
        </TextoProvisorio>
      </div>
      <div className="px-6">
        <SeparadorMetal />
      </div>
      <nav aria-label="Menú principal" className="px-4 py-8">
        <MenuPrincipal />
      </nav>
      <div className="mt-auto border-t border-linea px-6 py-6 empty:hidden">
        <LinkInstagram />
      </div>
    </aside>
  );
}
