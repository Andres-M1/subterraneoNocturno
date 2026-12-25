// Formato del texto de las notas, pensado para escribirlo sin saber código:
//   - Una línea vacía separa párrafos. Un salto de línea simple se respeta.
//   - Una línea que empieza con "## " es un subtítulo.
//   - **así** va en negrita.
// Se convierte en bloques de datos que el componente TextoNota muestra como
// elementos de React. Nunca se interpreta HTML: si alguien escribe <script>,
// se ve tal cual, como texto.

export const MARCA_SUBTITULO = "## ";
export const MARCA_NEGRITA = "**";

export type Fragmento = { texto: string; negrita: boolean };

export type BloqueTexto =
  | { tipo: "subtitulo"; fragmentos: Fragmento[] }
  | { tipo: "parrafo"; lineas: Fragmento[][] };

// "Hola **mundo**" → [{ "Hola ", normal }, { "mundo", negrita }].
// Un ** sin cerrar queda como texto.
export function fragmentosDeLinea(linea: string): Fragmento[] {
  const fragmentos: Fragmento[] = [];
  const negritas = /\*\*(.+?)\*\*/g;
  let desde = 0;
  for (const coincidencia of linea.matchAll(negritas)) {
    if (coincidencia.index > desde) {
      fragmentos.push({ texto: linea.slice(desde, coincidencia.index), negrita: false });
    }
    fragmentos.push({ texto: coincidencia[1], negrita: true });
    desde = coincidencia.index + coincidencia[0].length;
  }
  if (desde < linea.length) fragmentos.push({ texto: linea.slice(desde), negrita: false });
  return fragmentos;
}

export function esLineaSubtitulo(linea: string) {
  return linea.startsWith(MARCA_SUBTITULO) && linea.slice(MARCA_SUBTITULO.length).trim() !== "";
}

export function bloquesDeTexto(texto: string): BloqueTexto[] {
  const bloques: BloqueTexto[] = [];
  let lineasParrafo: string[] = [];

  const cerrarParrafo = () => {
    if (lineasParrafo.length > 0) {
      bloques.push({ tipo: "parrafo", lineas: lineasParrafo.map(fragmentosDeLinea) });
      lineasParrafo = [];
    }
  };

  for (const lineaOriginal of texto.replace(/\r\n?/g, "\n").split("\n")) {
    const linea = lineaOriginal.trimEnd();
    if (linea.trim() === "") {
      cerrarParrafo();
    } else if (esLineaSubtitulo(linea)) {
      // Un subtítulo corta el párrafo aunque no haya línea vacía.
      cerrarParrafo();
      bloques.push({
        tipo: "subtitulo",
        fragmentos: fragmentosDeLinea(linea.slice(MARCA_SUBTITULO.length).trim()),
      });
    } else {
      lineasParrafo.push(linea);
    }
  }
  cerrarParrafo();
  return bloques;
}
