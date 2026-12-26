// Reglas de archivos compartidas entre el navegador y el servidor.
// El servidor las vuelve a comprobar siempre: lo del navegador es solo comodidad.

// Solo se suben imágenes (los PDF viven en Google Drive).
export type TipoArchivo = "portada" | "flyer" | "banda" | "resena" | "ilustrador" | "nota" | "noticia";

export const TIPOS_ARCHIVO: TipoArchivo[] = [
  "portada",
  "flyer",
  "banda",
  "resena",
  "ilustrador",
  "nota",
  "noticia",
];

const MEGABYTE = 1024 * 1024;

export const TAMANO_MAXIMO_POR_TIPO: Record<TipoArchivo, number> = {
  portada: 5 * MEGABYTE,
  flyer: 5 * MEGABYTE,
  banda: 5 * MEGABYTE,
  resena: 5 * MEGABYTE,
  ilustrador: 5 * MEGABYTE,
  // Cada página de una nota.
  nota: 5 * MEGABYTE,
  noticia: 5 * MEGABYTE,
};

// Tamaño máximo de la imagen ORIGINAL que se acepta en el navegador:
// después se achica y la que se sube tiene que entrar en el límite de arriba.
export const TAMANO_MAXIMO_ORIGINAL = 30 * MEGABYTE;

// Tamaño máximo de un PDF que se convierte en páginas en el navegador (notas).
export const TAMANO_MAXIMO_PDF = 100 * MEGABYTE;

// Para mostrar los límites de arriba en el panel, por ejemplo "30 MB".
export function textoMegabytes(bytes: number) {
  return `${bytes / MEGABYTE} MB`;
}

// Sin SVG: puede contener scripts.
export const TIPOS_MIME_POR_TIPO: Record<TipoArchivo, string[]> = {
  portada: ["image/jpeg", "image/png", "image/webp"],
  flyer: ["image/jpeg", "image/png", "image/webp"],
  banda: ["image/jpeg", "image/png", "image/webp"],
  resena: ["image/jpeg", "image/png", "image/webp"],
  ilustrador: ["image/jpeg", "image/png", "image/webp"],
  nota: ["image/jpeg", "image/png", "image/webp"],
  noticia: ["image/jpeg", "image/png", "image/webp"],
};

export const CARPETA_POR_TIPO: Record<TipoArchivo, string> = {
  portada: "portadas",
  flyer: "flyers",
  banda: "bandas",
  resena: "resenas",
  ilustrador: "ilustradores",
  nota: "notas",
  noticia: "noticias",
};

export const EXTENSION_POR_TIPO_MIME: Record<string, string> = {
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

// Todas las rutas de subida posibles, por ejemplo "flyers/flyer.webp".
export const RUTAS_DE_SUBIDA = TIPOS_ARCHIVO.flatMap((tipo) =>
  TIPOS_MIME_POR_TIPO[tipo].map((tipoMime) => rutaParaArchivo(tipo, tipoMime)),
);

// Tipo de archivo según la carpeta de una ruta de subida ya validada.
export function tipoDeRuta(ruta: string): TipoArchivo | null {
  return TIPOS_ARCHIVO.find((tipo) => ruta.startsWith(`${CARPETA_POR_TIPO[tipo]}/`)) ?? null;
}
