import { LinkAdmin } from "./link-admin";
import { LinkInstagram } from "./link-instagram";
import { Logo } from "./logo";
import { MenuPrincipal } from "./menu-principal";
import { SeparadorMetal } from "./separador-metal";
import { SimboloRitual } from "./simbolo-ritual";

// Solo en pantallas grandes: fija a la izquierda, de cerca del 20 % del
// ancho (--ancho-barra en globals.css). En el celular está en MenuCelular.
// Arriba, el logo y el menú: si no entran en el alto de la pantalla, se
// desplazan con una barra fina (estilo en globals.css). Abajo, Instagram y
// Admin, siempre a la vista. En pantallas bajas se achican el logo, los
// espacios y las opciones del menú para que entre más.
export function BarraLateral() {
  return (
    <aside className="fixed inset-y-0 left-0 hidden w-(--ancho-barra) flex-col border-r border-linea bg-linear-to-b from-superficie/85 to-fondo/70 shadow-[8px_0_30px_-20px_rgb(0_0_0/1)] lg:flex">
      {/* scroll-py: al recorrer con el teclado, el borde de foco se ve entero. */}
      <div className="min-h-0 flex-1 scroll-py-2 overflow-x-hidden overflow-y-auto">
        <div className="flex flex-col items-center gap-6 px-5 pt-10 pb-6 text-center pantalla-baja:pt-5 pantalla-baja:pb-3">
          <Logo className="w-48 pantalla-baja:w-36" />
        </div>
        <div className="px-5">
          <SeparadorMetal />
        </div>
        <nav
          aria-label="Menú principal"
          className="px-3 py-8 pantalla-baja:py-3 pantalla-baja:[&_a]:min-h-10"
        >
          <MenuPrincipal />
        </nav>
      </div>
      {/* shrink-0: nunca se achica. overflow-hidden: recorta el símbolo, que sale del borde. */}
      <div className="relative flex shrink-0 flex-col items-start gap-1 overflow-hidden border-t border-linea px-5 pt-5 pb-4 pantalla-baja:pt-2 pantalla-baja:pb-2">
        <SimboloRitual className="absolute -right-10 -bottom-10 h-40 w-40 opacity-[0.07]" />
        <LinkInstagram />
        <LinkAdmin />
      </div>
    </aside>
  );
}
