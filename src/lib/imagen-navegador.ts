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

type AjustesAchicado = {
  ladoMaximo: number;
  // Calidades a probar en orden, hasta que la imagen entre en el tamaño máximo.
  calidades: number[];
};

// 2000 px del lado mayor y WebP de buena calidad: el texto de flyers
// y portadas sigue nítido, y el archivo pesa mucho menos.
const AJUSTES_COMUNES: AjustesAchicado = { ladoMaximo: 2000, calidades: [0.9] };

// Las reseñas, las páginas de las notas y las noticias traen el texto en la imagen: van más
// grandes para que la letra chica se lea. Si pasan del tamaño máximo, se baja
// la calidad de a poco.
const AJUSTES_CON_TEXTO: AjustesAchicado = {
  ladoMaximo: 2800,
  calidades: [0.9, 0.85, 0.8, 0.75, 0.7, 0.65, 0.6],
};

const AJUSTES_POR_TIPO: Record<TipoArchivo, AjustesAchicado> = {
  portada: AJUSTES_COMUNES,
  flyer: AJUSTES_COMUNES,
  banda: AJUSTES_COMUNES,
  resena: AJUSTES_CON_TEXTO,
  ilustrador: AJUSTES_COMUNES,
  nota: AJUSTES_CON_TEXTO,
  noticia: AJUSTES_CON_TEXTO,
};

export class ErrorImagen extends Error {}

// Devuelve una versión más liviana de la imagen. Si no se gana nada
// (ya era chica y liviana), devuelve la original sin tocarla.
export async function achicarImagen(original: File, tipo: TipoArchivo): Promise<File> {
  const { ladoMaximo, calidades } = AJUSTES_POR_TIPO[tipo];
  let mapaDeBits: ImageBitmap;
  try {
    // Respeta la orientación de las fotos de celular.
    mapaDeBits = await createImageBitmap(original, { imageOrientation: "from-image" });
  } catch {
    throw new ErrorImagen("No se pudo leer la imagen. Probá con un JPG, PNG o WebP.");
  }

  const escala = Math.min(1, ladoMaximo / Math.max(mapaDeBits.width, mapaDeBits.height));
  const lienzo = document.createElement("canvas");
  lienzo.width = Math.round(mapaDeBits.width * escala);
  lienzo.height = Math.round(mapaDeBits.height * escala);
  const contexto = lienzo.getContext("2d");
  if (!contexto) return original;
  contexto.imageSmoothingQuality = "high";
  contexto.drawImage(mapaDeBits, 0, 0, lienzo.width, lienzo.height);
  mapaDeBits.close();

  const aBlob = (tipoMime: string, calidad: number) =>
    new Promise<Blob | null>((resolver) => lienzo.toBlob(resolver, tipoMime, calidad));

  let achicada: Blob | null = null;
  for (const [intento, calidad] of calidades.entries()) {
    achicada = await aBlob("image/webp", calidad);
    // Algunos navegadores no generan WebP: se usa JPG, o PNG si el original
    // era PNG (para no perder la transparencia de un logo). El PNG no tiene
    // calidad: si en el primer intento quedó muy pesado, se pasa a JPG.
    if (achicada?.type !== "image/webp") {
      const usarPng = original.type === "image/png" && intento === 0;
      achicada = await aBlob(usarPng ? "image/png" : "image/jpeg", calidad);
    }
    if (!achicada || achicada.size <= TAMANO_MAXIMO_POR_TIPO[tipo]) break;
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
  const imagen = await achicarImagen(original, tipo);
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

const ALTO_MINIATURA = 160;

// Miniatura liviana (data:) para mostrar una imagen elegida antes de subirla.
// Se usa data: y no blob: para no tener que abrir el CSP.
export async function miniaturaDeImagen(archivo: File, alto = ALTO_MINIATURA) {
  let mapaDeBits: ImageBitmap;
  try {
    mapaDeBits = await createImageBitmap(archivo, {
      resizeHeight: alto,
      resizeQuality: "medium",
      imageOrientation: "from-image",
    });
  } catch {
    throw new ErrorImagen("No se pudo leer la imagen. Probá con un JPG, PNG o WebP.");
  }
  const lienzo = document.createElement("canvas");
  lienzo.width = mapaDeBits.width;
  lienzo.height = mapaDeBits.height;
  lienzo.getContext("2d")?.drawImage(mapaDeBits, 0, 0);
  mapaDeBits.close();
  return lienzo.toDataURL("image/jpeg", 0.8);
}
