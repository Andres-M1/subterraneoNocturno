import { Logo } from "./logo";
import { MenuCelular } from "./menu-celular";

// Solo en celular y tablet: arriba, con el menú desplegable.
export function BarraSuperior() {
  return (
    <header className="sticky top-0 z-10 flex items-center justify-between gap-4 border-b border-linea bg-fondo px-4 py-3 lg:hidden">
      <Logo tamano="chico" />
      <MenuCelular />
    </header>
  );
}
