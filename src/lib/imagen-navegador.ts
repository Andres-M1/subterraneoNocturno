// Solo para el navegador: achica una imagen y la sube directo a Vercel Blob.
import { upload } from "@vercel/blob/client";
import {
  TAMANO_MAXIMO_ORIGINAL,
  TAMANO_MAXIMO_POR_TIPO,
  TIPOS_MIME_POR_TIPO,
  rutaParaArchivo,
  textoTamanoMaximo,
  type TipoArchivo,
} from "./archivos";

// 2000 px del lado mayor y WebP de buena calidad: el texto de flyers
// y portadas sigue nítido, y el archivo pesa mucho menos.
const LADO_MAXIMO = 2000;
const CALIDAD = 0.9;

export class ErrorImagen extends Error {}

// Devuelve una versión más liviana de la imagen. Si no se gana nada
// (ya era chica y liviana), devuelve la original sin tocarla.
export async function achicarImagen(original: File): Promise<File> {
  let mapaDeBits: ImageBitmap;
  try {
    // Respeta la orientación de las fotos de celular.
    mapaDeBits = await createImageBitmap(original, { imageOrientation: "from-image" });
  } catch {
    throw new ErrorImagen("No se pudo leer la imagen. Probá con un JPG, PNG o WebP.");
  }

  const escala = Math.min(1, LADO_MAXIMO / Math.max(mapaDeBits.width, mapaDeBits.height));
  const lienzo = document.createElement("canvas");
  lienzo.width = Math.round(mapaDeBits.width * escala);
  lienzo.height = Math.round(mapaDeBits.height * escala);
  const contexto = lienzo.getContext("2d");
  if (!contexto) return original;
  contexto.imageSmoothingQuality = "high";
  contexto.drawImage(mapaDeBits, 0, 0, lienzo.width, lienzo.height);
  mapaDeBits.close();

  const aBlob = (tipo: string) =>
    new Promise<Blob | null>((resolver) => lienzo.toBlob(resolver, tipo, CALIDAD));
  let achicada = await aBlob("image/webp");
  // Algunos navegadores no generan WebP: se usa JPG, o PNG si el original
  // era PNG (para no perder la transparencia de un logo).
  if (achicada?.type !== "image/webp") {
    achicada = await aBlob(original.type === "image/png" ? "image/png" : "image/jpeg");
  }
  if (!achicada || (escala === 1 && achicada.size >= original.size)) return original;

  const extension = achicada.type.split("/")[1];
  return new File([achicada], `imagen.${extension}`, { type: achicada.type });
}

// Achica y sube la imagen. Devuelve su URL en Blob.
// Lanza ErrorImagen con un mensaje para mostrar si algo está mal.
export async function prepararYSubirImagen(
  original: File,
  tipo: TipoArchivo,
  alAvanzar: (porcentaje: number) => void,
) {
  if (!TIPOS_MIME_POR_TIPO[tipo].includes(original.type)) {
    throw new ErrorImagen("La imagen tiene que ser JPG, PNG o WebP.");
  }
  if (original.size > TAMANO_MAXIMO_ORIGINAL) {
    throw new ErrorImagen("La imagen es demasiado pesada. Probá con una más liviana.");
  }
  const imagen = await achicarImagen(original);
  if (imagen.size > TAMANO_MAXIMO_POR_TIPO[tipo]) {
    throw new ErrorImagen(
      `Aun achicada, la imagen pesa más de ${textoTamanoMaximo(tipo)}. Probá con otra.`,
    );
  }
  const blobSubido = await upload(rutaParaArchivo(tipo, imagen.type), imagen, {
    access: "public",
    handleUploadUrl: "/api/subida",
    contentType: imagen.type,
    onUploadProgress: ({ percentage }) => alAvanzar(Math.round(percentage)),
  });
  return blobSubido.url;
}
