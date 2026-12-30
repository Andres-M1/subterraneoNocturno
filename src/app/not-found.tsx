import type { Metadata } from "next";
import { NoEncontrado } from "@/components/publico/no-encontrado";
import LayoutPublico from "./(publico)/layout";

export const metadata: Metadata = { title: "Página no encontrada · Subterráneo Nocturno" };

// Para las direcciones que no existen. Queda afuera del layout público, así
// que el marco del sitio se agrega acá.
export default function NoEncontradoGeneral() {
  return (
    <LayoutPublico params={Promise.resolve({})}>
      <NoEncontrado />
    </LayoutPublico>
  );
}
