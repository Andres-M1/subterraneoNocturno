import { handleUpload, type HandleUploadBody } from "@vercel/blob/client";
import { NextResponse } from "next/server";
import { esAdmin } from "@/lib/auth";
import {
  TAMANO_MAXIMO_POR_TIPO,
  TIPOS_MIME_POR_TIPO,
  type TipoArchivo,
} from "@/lib/archivos";
import { esquemaRutaSubida } from "@/lib/validaciones";

const DURACION_TOKEN_MS = 10 * 60 * 1000;

// Entrega al navegador un permiso de corta duración para subir UN archivo
// directo a Blob. Solo para el admin, y limitado por ruta, tipo y tamaño.
export async function POST(request: Request) {
  if (!(await esAdmin())) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }

  try {
    const cuerpo = (await request.json()) as HandleUploadBody;
    // No usamos el aviso de "subida terminada": los archivos se verifican
    // en la server action al guardar. Así esta ruta solo entrega tokens.
    if (cuerpo?.type !== "blob.generate-client-token") {
      return NextResponse.json({ error: "Pedido inválido" }, { status: 400 });
    }

    const respuesta = await handleUpload({
      request,
      body: cuerpo,
      onBeforeGenerateToken: async (rutaPedida) => {
        const ruta = esquemaRutaSubida.parse(rutaPedida);
        const tipo: TipoArchivo = ruta.startsWith("pdfs/") ? "pdf" : "portada";
        return {
          allowedContentTypes: TIPOS_MIME_POR_TIPO[tipo],
          maximumSizeInBytes: TAMANO_MAXIMO_POR_TIPO[tipo],
          addRandomSuffix: true,
          allowOverwrite: false,
          validUntil: Date.now() + DURACION_TOKEN_MS,
        };
      },
    });
    return NextResponse.json(respuesta);
  } catch (error) {
    console.error("Error al generar el token de subida:", error);
    return NextResponse.json(
      { error: "No se pudo preparar la subida" },
      { status: 400 },
    );
  }
}
