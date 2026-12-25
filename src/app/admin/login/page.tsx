import { Logo } from "@/components/publico/logo";
import { FormularioLogin } from "./formulario-login";

export default function PaginaLogin() {
  return (
    <main className="mx-auto flex max-w-sm flex-col gap-6 px-4 py-16">
      <Logo sinLink className="mx-auto w-40" />
      <h1 className="text-2xl font-semibold">Iniciar sesión</h1>
      <FormularioLogin />
    </main>
  );
}
