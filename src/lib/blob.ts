import { BlobNotFoundError, del, head } from "@vercel/blob";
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
// Si no los cumple, se borra de Blob para no dejar basura. El motivo del
// rechazo queda en el registro del servidor; al usuario no se le muestra.
export async function verificarArchivoSubido(url: string, tipo: TipoArchivo) {
  const rechazo = await buscarMotivoDeRechazo(url, tipo);
  if (!rechazo) return true;

  console.warn(`Imagen rechazada (${tipo}): ${rechazo.motivo}.`, url);
  if (rechazo.borrar) await borrarArchivos([url]);
  return false;
}

type Rechazo = {
  motivo: string;
  // Solo se borra lo que existe y es de nuestro store.
  borrar: boolean;
};

async function buscarMotivoDeRechazo(url: string, tipo: TipoArchivo): Promise<Rechazo | null> {
  if (!esUrlDeNuestroStore(url, tipo)) {
    return { motivo: "la dirección no es de nuestro Blob o de su carpeta", borrar: false };
  }

  let metadatos: Awaited<ReturnType<typeof head>>;
  try {
    metadatos = await head(url);
  } catch (error) {
    // Por ejemplo, una imagen que ya se borró y el navegador volvió a mandar.
    if (error instanceof BlobNotFoundError) {
      return { motivo: "no se encontró en Blob", borrar: false };
    }
    throw error;
  }

  const tipoMime = metadatos.contentType;
  if (!TIPOS_MIME_POR_TIPO[tipo].includes(tipoMime)) {
    return { motivo: `tipo no permitido (${tipoMime})`, borrar: true };
  }
  const tamanoMaximo = TAMANO_MAXIMO_POR_TIPO[tipo];
  if (metadatos.size <= 0 || metadatos.size > tamanoMaximo) {
    return {
      motivo: `tamaño no permitido (${metadatos.size} bytes; máximo ${tamanoMaximo})`,
      borrar: true,
    };
  }

  // Se piden solo los primeros bytes, no el archivo entero.
  const respuesta = await fetch(url, {
    headers: { Range: `bytes=0-${BYTES_A_LEER - 1}` },
    cache: "no-store",
    redirect: "error",
  });
  if (!respuesta.ok) {
    return { motivo: `no se pudo leer el comienzo (HTTP ${respuesta.status})`, borrar: true };
  }
  const bytes = new Uint8Array(await respuesta.arrayBuffer()).subarray(0, BYTES_A_LEER);
  if (!FIRMAS_POR_TIPO_MIME[tipoMime](bytes)) {
    return { motivo: `el contenido no es un ${tipoMime} de verdad`, borrar: true };
  }
  return null;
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
