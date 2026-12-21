import { Suspense } from "react";
import { exigirAdmin } from "@/lib/auth";
import { salir } from "./acciones";

async function PanelAdmin() {
  await exigirAdmin();
  return (
    <>
      <h1>Panel del admin</h1>
      <form action={salir}>
        <button type="submit" className="min-h-11 cursor-pointer underline">
          Cerrar sesión
        </button>
      </form>
    </>
  );
}

export default function PaginaAdmin() {
  return (
    <main>
      <Suspense>
        <PanelAdmin />
      </Suspense>
    </main>
  );
}
