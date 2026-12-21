import { FormularioLogin } from "./formulario-login";

export default function PaginaLogin() {
  return (
    <main className="mx-auto flex max-w-sm flex-col gap-6 px-4 py-16">
      <h1 className="text-2xl font-semibold">Iniciar sesión</h1>
      <FormularioLogin />
    </main>
  );
}
