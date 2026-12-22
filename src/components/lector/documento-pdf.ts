// Carga de PDF con pdf.js, pidiendo el archivo por partes.
// Solo se usa en el navegador: se importa de forma dinámica desde el lector.
import {
  GlobalWorkerOptions,
  PDFDataRangeTransport,
  getDocument,
  type PDFDocumentProxy,
} from "pdfjs-dist";

let workerCreado: Worker | null = null;

function prepararWorker() {
  if (workerCreado) return;
  // El worker se sirve desde nuestro propio dominio (CSP 'self').
  workerCreado = new Worker(
    new URL("pdfjs-dist/build/pdf.worker.min.mjs", import.meta.url),
    { type: "module" },
  );
  GlobalWorkerOptions.workerPort = workerCreado;
}

// Blob responde a pedidos por rango, pero no deja leer el header
// Accept-Ranges desde otro dominio, así que pdf.js no se daría cuenta y
// bajaría el archivo entero. Con este transporte, pdf.js pide solo lo que
// necesita para cada página.
class TransportePorRangos extends PDFDataRangeTransport {
  private readonly cancelador = new AbortController();

  constructor(
    private readonly url: string,
    tamano: number,
    private readonly alFallar: () => void,
  ) {
    super(tamano, null);
  }

  override requestDataRange(inicio: number, fin: number) {
    this.pedirRango(inicio, fin).catch(() =>
      // Un reintento por si la red del celular tuvo un corte breve.
      this.pedirRango(inicio, fin).catch((error) => {
        if (this.cancelador.signal.aborted) return;
        console.error("No se pudo leer una parte del PDF:", error);
        this.alFallar();
      }),
    );
  }

  private async pedirRango(inicio: number, fin: number) {
    const respuesta = await fetch(this.url, {
      headers: { Range: `bytes=${inicio}-${fin - 1}` },
      signal: this.cancelador.signal,
    });
    if (respuesta.status !== 206) {
      throw new Error(`Respuesta inesperada: ${respuesta.status}`);
    }
    this.onDataRange(inicio, new Uint8Array(await respuesta.arrayBuffer()));
  }

  override abort() {
    this.cancelador.abort();
  }
}

// Devuelve la tarea de carga: su .promise da el documento y .destroy()
// corta los pedidos y libera la memoria.
export function abrirPdf(
  url: string,
  tamano: number | null,
  alFallar: () => void,
) {
  prepararWorker();
  const opcionesComunes = {
    // Sin WebAssembly: así el CSP no necesita 'wasm-unsafe-eval'.
    useWasm: false,
    // Solo se baja lo que hace falta para las páginas que se muestran.
    disableAutoFetch: true,
    // Bloques chicos: al abrir, pdf.js lee el índice de páginas, que en los
    // PDF no optimizados está repartido por todo el archivo. Los bloques
    // contiguos se piden juntos, así que las imágenes grandes no se trocean.
    rangeChunkSize: 8192,
    enableXfa: false,
  };
  return tamano
    ? getDocument({ ...opcionesComunes, range: new TransportePorRangos(url, tamano, alFallar) })
    : // Si no sabemos el tamaño, se baja el archivo entero.
      getDocument({ ...opcionesComunes, url });
}

// Dibuja una página al ancho pedido (en píxeles de pantalla) y la devuelve
// como imagen lista para copiar en cualquier canvas.
export async function dibujarPagina(
  documento: PDFDocumentProxy,
  numeroPagina: number,
  anchoEnPixeles: number,
) {
  const pagina = await documento.getPage(numeroPagina);
  const vistaBase = pagina.getViewport({ scale: 1 });
  const vista = pagina.getViewport({ scale: anchoEnPixeles / vistaBase.width });

  const lienzo = document.createElement("canvas");
  lienzo.width = Math.floor(vista.width);
  lienzo.height = Math.floor(vista.height);
  await pagina.render({ canvas: lienzo, viewport: vista }).promise;
  pagina.cleanup();

  const imagen = await createImageBitmap(lienzo);
  // Libera la memoria del canvas auxiliar enseguida.
  lienzo.width = 0;
  lienzo.height = 0;
  return imagen;
}

// Proporción ancho/alto de la primera página, para reservar el espacio.
export async function proporcionDePagina(documento: PDFDocumentProxy) {
  const vista = (await documento.getPage(1)).getViewport({ scale: 1 });
  return vista.width / vista.height;
}

export type { PDFDocumentProxy };
