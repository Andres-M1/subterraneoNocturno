import { LEMA } from "@/lib/sitio";
import { LinkAdmin } from "./link-admin";
import { LinkInstagram } from "./link-instagram";
import { Logo } from "./logo";
import { MenuPrincipal } from "./menu-principal";
import { SeparadorMetal } from "./separador-metal";
import { SimboloRitual } from "./simbolo-ritual";
import { TextoProvisorio } from "./texto-provisorio";

// Solo en pantallas grandes: fija a la izquierda, de cerca del 20 % del
// ancho (--ancho-barra en globals.css). En el celular está en MenuCelular.
export function BarraLateral() {
  return (
    <aside className="fixed inset-y-0 left-0 hidden w-(--ancho-barra) flex-col overflow-y-auto overflow-x-hidden border-r border-linea bg-linear-to-b from-superficie/85 to-fondo/70 shadow-[8px_0_30px_-20px_rgb(0_0_0/1)] lg:flex">
      <div className="flex flex-col items-center gap-6 px-5 pt-10 pb-6 text-center">
        <Logo />
        <TextoProvisorio>
          <p className="text-xs uppercase tracking-[0.15em] text-acento-texto">{LEMA}</p>
        </TextoProvisorio>
      </div>
      <div className="px-5">
        <SeparadorMetal />
      </div>
      <nav aria-label="Menú principal" className="px-3 py-8">
        <MenuPrincipal />
      </nav>
      <div className="relative mt-auto flex flex-col items-start gap-1 border-t border-linea px-5 pt-5 pb-4">
        <SimboloRitual className="absolute -right-10 -bottom-10 h-40 w-40 opacity-[0.07]" />
        <LinkInstagram />
        <LinkAdmin />
      </div>
    </aside>
  );
}
