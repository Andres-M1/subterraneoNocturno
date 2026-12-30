import Link from "next/link";
import { estiloBotonPrincipal } from "./estilos";
import { TituloSeccion } from "./titulo-seccion";

// Contenido de la página "no encontrado": direcciones que no existen y
// registros borrados.
export function NoEncontrado() {
  return (
    <div className="flex flex-col items-start gap-8">
      <div className="w-full">
        <TituloSeccion titulo="Página no encontrada" nivel="h1" />
      </div>
      <p className="max-w-prose leading-relaxed">
        Esta página no existe o ya no está disponible.
      </p>
      <Link href="/" className={estiloBotonPrincipal}>
        Volver al inicio
      </Link>
    </div>
  );
}
