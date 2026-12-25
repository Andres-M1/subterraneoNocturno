import { Logo } from "./logo";
import { MenuCelular } from "./menu-celular";

// Solo en celular y tablet: arriba, con el botón que abre el menú lateral.
// Lleva el nombre en letras: el logo en imagen no se leería tan chico.
export function BarraSuperior() {
  return (
    <header className="sticky top-0 z-10 flex items-center justify-between gap-4 border-b border-linea bg-fondo px-4 py-3 shadow-[0_10px_24px_-16px_rgb(0_0_0/1)] lg:hidden">
      <Logo variante="texto" />
      <MenuCelular />
    </header>
  );
}
