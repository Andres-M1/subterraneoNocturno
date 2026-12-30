import { NoEncontrado } from "@/components/publico/no-encontrado";

// La usan las páginas públicas al llamar a notFound(). El marco (barra lateral
// y pie) ya lo pone el layout público.
export default function NoEncontradoPublico() {
  return <NoEncontrado />;
}
