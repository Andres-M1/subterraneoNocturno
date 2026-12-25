// Copia a public/pdfjs/ los archivos que pdf.js carga por su cuenta en el
// navegador (el worker, los decodificadores de JPEG 2000 y JBIG2 y las
// fuentes). Corre en cada `npm install`, así siempre coinciden con la versión
// instalada. Solo los usa el panel, al elegir un PDF.
import { cpSync, mkdirSync, rmSync } from "node:fs";
import { join } from "node:path";

const ORIGEN = join("node_modules", "pdfjs-dist");
const DESTINO = join("public", "pdfjs");

rmSync(DESTINO, { recursive: true, force: true });
mkdirSync(join(DESTINO, "wasm"), { recursive: true });

cpSync(join(ORIGEN, "build", "pdf.worker.min.mjs"), join(DESTINO, "pdf.worker.min.mjs"));
cpSync(join(ORIGEN, "LICENSE"), join(DESTINO, "LICENSE"));
// Versiones en JavaScript común de los decodificadores: no necesitan
// WebAssembly, así que alcanza con la política de seguridad actual.
for (const archivo of [
  "openjpeg_nowasm_fallback.js",
  "jbig2_nowasm_fallback.js",
  "LICENSE_OPENJPEG",
  "LICENSE_PDFJS_OPENJPEG",
  "LICENSE_JBIG2",
  "LICENSE_PDFJS_JBIG2",
]) {
  cpSync(join(ORIGEN, "wasm", archivo), join(DESTINO, "wasm", archivo));
}
for (const carpeta of ["standard_fonts", "cmaps", "iccs"]) {
  cpSync(join(ORIGEN, carpeta), join(DESTINO, carpeta), { recursive: true });
}

console.log("pdf.js copiado a public/pdfjs/");
