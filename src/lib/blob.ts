import { del, head } from "@vercel/blob";
import {
  CARPETA_POR_TIPO,
  TAMANO_MAXIMO_POR_TIPO,
  TIPOS_MIME_POR_TIPO,
  type TipoArchivo,
} from "./archivos";
import { hostDelStoreDeBlob } from "./host-blob";

// Firmas (primeros bytes) que identifican el formato real de cada archivo.
// No se confía en el tipo que declara el navegador.
const FIRMAS_POR_TIPO_MIME: Record<string, (bytes: Uint8Array) => boolean> = {
  "application/pdf": (bytes) => empiezaCon(bytes, [0x25, 0x50, 0x44, 0x46, 0x2d]), // %PDF-
  "image/jpeg": (bytes) => empiezaCon(bytes, [0xff, 0xd8, 0xff]),
  "image/png": (bytes) =>
    empiezaCon(bytes, [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
  "image/webp": (bytes) =>
    empiezaCon(bytes, [0x52, 0x49, 0x46, 0x46]) && // RIFF
    empiezaCon(bytes.subarray(8), [0x57, 0x45, 0x42, 0x50]), // WEBP
};
const BYTES_A_LEER = 16;

function empiezaCon(bytes: Uint8Array, firma: number[]) {
  return firma.every((byte, indice) => bytes[indice] === byte);
}

function hostDelStore() {
  const host = hostDelStoreDeBlob(process.env.BLOB_READ_WRITE_TOKEN);
  if (!host) throw new Error("Falta o es inválida BLOB_READ_WRITE_TOKEN");
  return host;
}

// Solo se aceptan URLs de nuestro store y de la carpeta que corresponde.
export function esUrlDeNuestroStore(url: string, tipo: TipoArchivo) {
  let urlParseada: URL;
  try {
    urlParseada = new URL(url);
  } catch {
    return false;
  }
  return (
    urlParseada.protocol === "https:" &&
    urlParseada.host === hostDelStore() &&
    urlParseada.pathname.startsWith(`/${CARPETA_POR_TIPO[tipo]}/`) &&
    !urlParseada.search &&
    !urlParseada.hash
  );
}

// Comprueba que el archivo subido exista y tenga el tipo y tamaño permitidos.
// Si no los cumple, se borra de Blob para no dejar basura.
export async function verificarArchivoSubido(url: string, tipo: TipoArchivo) {
  if (!esUrlDeNuestroStore(url, tipo)) return false;

  const metadatos = await head(url);
  const tipoMime = metadatos.contentType;
  const tipoDeclaradoPermitido = TIPOS_MIME_POR_TIPO[tipo].includes(tipoMime);
  const tamanoPermitido =
    metadatos.size > 0 && metadatos.size <= TAMANO_MAXIMO_POR_TIPO[tipo];

  let firmaCorrecta = false;
  if (tipoDeclaradoPermitido && tamanoPermitido) {
    // Se piden solo los primeros bytes, no el archivo entero.
    const respuesta = await fetch(url, {
      headers: { Range: `bytes=0-${BYTES_A_LEER - 1}` },
      cache: "no-store",
      redirect: "error",
    });
    if (respuesta.ok) {
      const bytes = new Uint8Array(await respuesta.arrayBuffer()).subarray(
        0,
        BYTES_A_LEER,
      );
      firmaCorrecta = FIRMAS_POR_TIPO_MIME[tipoMime](bytes);
    }
  }

  const esValido = tipoDeclaradoPermitido && tamanoPermitido && firmaCorrecta;
  if (!esValido) await borrarArchivos([url]);
  return esValido;
}

// Un error al borrar no debe romper la operación principal: queda en el log.
export async function borrarArchivos(urls: string[]) {
  if (urls.length === 0) return;
  try {
    await del(urls);
  } catch (error) {
    console.error("No se pudieron borrar archivos de Blob:", urls, error);
  }
}

// Tamaño en bytes de un archivo de nuestro store, o null si no se puede saber.
// El lector de PDF lo necesita para pedir el archivo por partes.
export async function tamanoDeArchivo(url: string) {
  try {
    return (await head(url)).size;
  } catch (error) {
    console.error("No se pudo leer el tamaño de un archivo de Blob:", error);
    return null;
  }
}
