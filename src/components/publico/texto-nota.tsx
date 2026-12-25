import { Fragment } from "react";
import { bloquesDeTexto, type Fragmento } from "@/lib/texto-nota";

// Muestra el texto de una nota (ver el formato en src/lib/texto-nota.ts).
// Todo se arma con elementos de React: el texto nunca se interpreta como HTML.
// Sin hooks: sirve en el sitio y en la vista previa del panel.

function Linea({ fragmentos }: { fragmentos: Fragmento[] }) {
  return fragmentos.map((fragmento, indice) =>
    fragmento.negrita ? (
      <strong key={indice} className="font-bold text-texto">
        {fragmento.texto}
      </strong>
    ) : (
      <Fragment key={indice}>{fragmento.texto}</Fragment>
    ),
  );
}

export function TextoNota({ texto }: { texto: string }) {
  return (
    <div className="flex max-w-prose flex-col gap-5 leading-relaxed text-texto/90">
      {bloquesDeTexto(texto).map((bloque, indice) =>
        bloque.tipo === "subtitulo" ? (
          <h2
            key={indice}
            className="mt-3 font-titulo text-3xl uppercase leading-tight tracking-wide break-words text-texto"
          >
            <Linea fragmentos={bloque.fragmentos} />
          </h2>
        ) : (
          <p key={indice} className="break-words">
            {bloque.lineas.map((fragmentos, numeroLinea) => (
              <Fragment key={numeroLinea}>
                {numeroLinea > 0 && <br />}
                <Linea fragmentos={fragmentos} />
              </Fragment>
            ))}
          </p>
        ),
      )}
    </div>
  );
}
