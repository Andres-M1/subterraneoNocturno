import { salir } from "@/app/admin/acciones";
import { MenuPanel } from "@/components/admin/menu-panel";

// Marco del panel: menú de secciones y "Cerrar sesión".
// Cada página y cada acción sigue verificando la sesión por su cuenta.
export default function LayoutPanel({ children }: LayoutProps<"/admin">) {
  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-6 px-4 py-6">
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-texto/20 pb-4">
        <MenuPanel />
        <form action={salir}>
          <button type="submit" className="min-h-11 cursor-pointer px-2 underline">
            Cerrar sesión
          </button>
        </form>
      </header>
      {children}
    </div>
  );
}
