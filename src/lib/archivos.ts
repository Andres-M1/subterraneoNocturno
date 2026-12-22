// Reglas de archivos compartidas entre el navegador y el servidor.
// El servidor las vuelve a comprobar siempre: lo del navegador es solo comodidad.

export type TipoArchivo = "pdf" | "portada";

const MEGABYTE = 1024 * 1024;

export const TAMANO_MAXIMO_POR_TIPO: Record<TipoArchivo, number> = {
  pdf: 70 * MEGABYTE,
  portada: 5 * MEGABYTE,
};

// Sin SVG: puede contener scripts.
export const TIPOS_MIME_POR_TIPO: Record<TipoArchivo, string[]> = {
  pdf: ["application/pdf"],
  portada: ["image/jpeg", "image/png", "image/webp"],
};

export const CARPETA_POR_TIPO: Record<TipoArchivo, string> = {
  pdf: "pdfs",
  portada: "portadas",
};

export const EXTENSION_POR_TIPO_MIME: Record<string, string> = {
  "application/pdf": "pdf",
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

// El nombre original del archivo no se usa: la ruta se arma con datos fijos
// y Blob le agrega un sufijo aleatorio.
export function rutaParaArchivo(tipo: TipoArchivo, tipoMime: string) {
  return `${CARPETA_POR_TIPO[tipo]}/${tipo}.${EXTENSION_POR_TIPO_MIME[tipoMime]}`;
}

export function textoTamanoMaximo(tipo: TipoArchivo) {
  return `${TAMANO_MAXIMO_POR_TIPO[tipo] / MEGABYTE} MB`;
}
