import { RecuadroAdmin } from "@/components/admin/barra-panel";
import { estiloTarjeta } from "@/components/admin/estilos-panel";
import { Logo } from "@/components/publico/logo";
import { FormularioLogin } from "./formulario-login";

export default function PaginaLogin() {
  return (
    <div className="fondo-gastado font-texto">
      <main className="flex min-h-dvh items-center justify-center px-4 py-10">
        <div className="flex w-full max-w-sm flex-col items-center gap-6">
          <Logo sinLink className="w-44" />
          <RecuadroAdmin />
          <div className={`${estiloTarjeta} flex w-full flex-col gap-6 p-6 sm:p-8`}>
            <h1 className="font-titulo text-3xl uppercase tracking-wide text-texto">Iniciar sesión</h1>
            <FormularioLogin />
          </div>
        </div>
      </main>
    </div>
  );
}
