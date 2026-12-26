// Solo para el navegador del panel: convierte cada página de un PDF en una
// imagen. pdf.js se carga recién al llamar a abrirPdf (import dinámico), así
// que el sitio público nunca lo descarga.
import type { PDFDocumentLoadingTask, PDFDocumentProxy } from "pdfjs-dist";
import { TAMANO_MAXIMO_PDF, textoMegabytes } from "./archivos";

// Archivos que pdf.js pide por su cuenta. Se copian a public/ al instalar
// (scripts/copiar-pdfjs.mjs), siempre de la misma versión que la librería.
const RUTA_PDFJS = "/pdfjs/";

// Igual que las reseñas: suficiente para leer la letra chica.
const LADO_MAXIMO_PAGINA = 2800;

export class ErrorPdf extends Error {}

export type PdfAbierto = {
  cantidadPaginas: number;
  // Devuelve la página como imagen PNG (sin pérdida: después se achica
  // como cualquier otra imagen) y si salió en blanco.
  convertirPagina: (numeroPagina: number) => Promise<{ archivo: File; enBlanco: boolean }>;
  cerrar: () => Promise<void>;
};

export async function abrirPdf(archivo: File): Promise<PdfAbierto> {
  if (archivo.size > TAMANO_MAXIMO_PDF) {
    throw new ErrorPdf(`El PDF es demasiado pesado (más de ${textoMegabytes(TAMANO_MAXIMO_PDF)}).`);
  }
  const pdfjs = await import("pdfjs-dist");
  pdfjs.GlobalWorkerOptions.workerSrc = `${RUTA_PDFJS}pdf.worker.min.mjs`;

  let tarea: PDFDocumentLoadingTask | undefined;
  let documento: PDFDocumentProxy;
  try {
    tarea = pdfjs.getDocument({
      data: new Uint8Array(await archivo.arrayBuffer()),
      // Sin WebAssembly (pdf.js 6 ya no usa eval): así alcanza con la política
      // de seguridad del sitio. JPEG 2000 y JBIG2 (comunes en escaneos) se
      // decodifican con la versión en JavaScript común, más lenta pero completa.
      useWasm: false,
      wasmUrl: `${RUTA_PDFJS}wasm/`,
      // Las letras se dibujan como formas: no depende de las fuentes del sistema.
      disableFontFace: true,
      standardFontDataUrl: `${RUTA_PDFJS}standard_fonts/`,
      cMapUrl: `${RUTA_PDFJS}cmaps/`,
      cMapPacked: true,
      iccUrl: `${RUTA_PDFJS}iccs/`,
      enableXfa: false,
    });
    documento = await tarea.promise;
  } catch (error) {
    console.error(error);
    await tarea?.destroy();
    if (error instanceof Error && error.name === "PasswordException") {
      throw new ErrorPdf("El PDF tiene contraseña. Guardalo sin contraseña y probá de nuevo.");
    }
    throw new ErrorPdf("No se pudo abrir el PDF. Probá con otro o subí las páginas como imágenes.");
  }

  return {
    cantidadPaginas: documento.numPages,
    convertirPagina: (numeroPagina) => convertirPagina(documento, numeroPagina),
    cerrar: () => tarea.destroy(),
  };
}

async function convertirPagina(documento: PDFDocumentProxy, numeroPagina: number) {
  const pagina = await documento.getPage(numeroPagina);
  const tamanoOriginal = pagina.getViewport({ scale: 1 });
  const escala = LADO_MAXIMO_PAGINA / Math.max(tamanoOriginal.width, tamanoOriginal.height);
  const vista = pagina.getViewport({ scale: escala });

  const lienzo = document.createElement("canvas");
  lienzo.width = Math.floor(vista.width);
  lienzo.height = Math.floor(vista.height);
  try {
    // Fondo blanco, como el papel (si no, las partes transparentes salen negras).
    await pagina.render({ canvas: lienzo, viewport: vista, background: "#ffffff" }).promise;
    const enBlanco = estaEnBlanco(lienzo);
    const imagen = await new Promise<Blob | null>((resolver) =>
      lienzo.toBlob(resolver, "image/png"),
    );
    if (!imagen) throw new Error("El navegador no pudo generar la imagen");
    return {
      archivo: new File([imagen], `pagina-${numeroPagina}.png`, { type: "image/png" }),
      enBlanco,
    };
  } finally {
    pagina.cleanup();
    // Libera la memoria del lienzo enseguida (importante en el celular).
    lienzo.width = 0;
    lienzo.height = 0;
  }
}

const LADO_MUESTRA = 300;
// Diferencia de color que ya cuenta como "algo dibujado".
const TOLERANCIA_COLOR = 24;

// Una página es "en blanco" si todos sus puntos tienen casi el mismo color.
// Pasa, por ejemplo, cuando una imagen escaneada no se pudo decodificar.
function estaEnBlanco(lienzo: HTMLCanvasElement) {
  const escala = Math.min(1, LADO_MUESTRA / Math.max(lienzo.width, lienzo.height));
  const muestra = document.createElement("canvas");
  muestra.width = Math.max(1, Math.round(lienzo.width * escala));
  muestra.height = Math.max(1, Math.round(lienzo.height * escala));
  const contexto = muestra.getContext("2d", { willReadFrequently: true });
  if (!contexto) return false;
  contexto.drawImage(lienzo, 0, 0, muestra.width, muestra.height);
  const { data: pixeles } = contexto.getImageData(0, 0, muestra.width, muestra.height);

  const [rojo, verde, azul] = [pixeles[0], pixeles[1], pixeles[2]];
  for (let indice = 0; indice < pixeles.length; indice += 4) {
    if (
      Math.abs(pixeles[indice] - rojo) > TOLERANCIA_COLOR ||
      Math.abs(pixeles[indice + 1] - verde) > TOLERANCIA_COLOR ||
      Math.abs(pixeles[indice + 2] - azul) > TOLERANCIA_COLOR
    ) {
      return false;
    }
  }
  return true;
}
