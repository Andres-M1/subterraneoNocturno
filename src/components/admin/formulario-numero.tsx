"use client";

import { upload } from "@vercel/blob/client";
import {
  startTransition,
  useActionState,
  useRef,
  useState,
  type FormEvent,
} from "react";
import type { EstadoFormularioNumero } from "@/app/admin/acciones";
import {
  TAMANO_MAXIMO_POR_TIPO,
  TIPOS_MIME_POR_TIPO,
  rutaParaArchivo,
  textoTamanoMaximo,
} from "@/lib/archivos";

type AccionNumero = (
  estadoAnterior: EstadoFormularioNumero,
  formulario: FormData,
) => Promise<EstadoFormularioNumero>;

type ValoresIniciales = {
  id: string;
  titulo: string;
  numero: number;
  fecha: string; // AAAA-MM-DD
  descripcion: string;
  portadaUrl: string;
  linkCarpetaDrive: string | null;
  linkFlipbook: string | null;
};

type Props = {
  accion: AccionNumero;
  valoresIniciales?: ValoresIniciales;
  textoBoton: string;
};

const estiloCampo =
  "min-h-11 rounded border border-texto/40 bg-transparent px-3 text-base";

export function FormularioNumero({ accion, valoresIniciales, textoBoton }: Props) {
  const esEdicion = Boolean(valoresIniciales);
  const [estado, guardar, guardando] = useActionState(accion, {});
  const [errorSubida, setErrorSubida] = useState<string>();
  const [progresoSubida, setProgresoSubida] = useState<string>();
  // Si el guardado falla (por ejemplo, número repetido), al reintentar
  // se reutiliza la portada ya subida en vez de subirla otra vez.
  const urlsYaSubidas = useRef(new Map<File, string>());

  function problemaDeLaPortada(archivo: File) {
    if (!TIPOS_MIME_POR_TIPO.portada.includes(archivo.type)) {
      return "La portada tiene que ser una imagen JPG, PNG o WebP.";
    }
    if (archivo.size > TAMANO_MAXIMO_POR_TIPO.portada) {
      return `La portada pesa más de ${textoTamanoMaximo("portada")}. Probá con una imagen más liviana.`;
    }
  }

  async function subirPortada(archivo: File) {
    const urlGuardada = urlsYaSubidas.current.get(archivo);
    if (urlGuardada) return urlGuardada;

    const blobSubido = await upload(rutaParaArchivo("portada", archivo.type), archivo, {
      access: "public",
      handleUploadUrl: "/api/subida",
      contentType: archivo.type,
      onUploadProgress: ({ percentage }) =>
        setProgresoSubida(`Subiendo la portada: ${Math.round(percentage)} %`),
    });
    urlsYaSubidas.current.set(archivo, blobSubido.url);
    return blobSubido.url;
  }

  async function alEnviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    setErrorSubida(undefined);
    const formulario = new FormData(evento.currentTarget);

    // La portada no viaja a nuestro servidor: va directo a Blob.
    const archivoPortada = formulario.get("archivoPortada") as File | null;
    formulario.delete("archivoPortada");
    let portadaUrl = valoresIniciales?.portadaUrl;

    if (archivoPortada && archivoPortada.size > 0) {
      const problema = problemaDeLaPortada(archivoPortada);
      if (problema) {
        setErrorSubida(problema);
        return;
      }
      try {
        portadaUrl = await subirPortada(archivoPortada);
      } catch (error) {
        console.error(error);
        setErrorSubida("No se pudo subir la portada. Probá de nuevo.");
        return;
      } finally {
        setProgresoSubida(undefined);
      }
    } else if (!portadaUrl) {
      setErrorSubida("Falta elegir la portada.");
      return;
    }

    formulario.set("portadaUrl", portadaUrl);
    startTransition(() => guardar(formulario));
  }

  const ocupado = guardando || progresoSubida !== undefined;
  const mensajeError = errorSubida ?? estado.error;

  return (
    <form onSubmit={alEnviar} className="flex flex-col gap-5">
      {valoresIniciales && <input type="hidden" name="id" value={valoresIniciales.id} />}

      <label className="flex flex-col gap-1">
        Título
        <input
          name="titulo"
          defaultValue={valoresIniciales?.titulo}
          maxLength={200}
          required
          className={estiloCampo}
        />
      </label>

      <div className="grid grid-cols-2 gap-4">
        <label className="flex flex-col gap-1">
          Número
          <input
            name="numero"
            type="number"
            inputMode="numeric"
            min={1}
            max={100000}
            defaultValue={valoresIniciales?.numero}
            required
            className={estiloCampo}
          />
        </label>
        <label className="flex flex-col gap-1">
          Fecha
          <input
            name="fecha"
            type="date"
            defaultValue={valoresIniciales?.fecha}
            required
            className={estiloCampo}
          />
        </label>
      </div>

      <label className="flex flex-col gap-1">
        Descripción
        <textarea
          name="descripcion"
          defaultValue={valoresIniciales?.descripcion}
          maxLength={2000}
          rows={4}
          className="rounded border border-texto/40 bg-transparent px-3 py-2 text-base"
        />
      </label>

      <label className="flex flex-col gap-1">
        Portada (JPG, PNG o WebP, hasta {textoTamanoMaximo("portada")})
        {esEdicion && (
          <span className="text-sm text-texto/70">Dejalo vacío para mantener la actual.</span>
        )}
        <input
          name="archivoPortada"
          type="file"
          accept={TIPOS_MIME_POR_TIPO.portada.join(",")}
          required={!esEdicion}
          className="min-h-11 py-2"
        />
      </label>

      <label className="flex flex-col gap-1">
        Link de Google Drive (PDF o carpeta)
        <span id="ayuda-link-carpeta" className="text-sm text-texto/70">
          Pegá el link del PDF o de la carpeta donde está. Antes, en Drive, tocá
          &quot;Compartir&quot; y elegí &quot;Cualquier persona con el enlace&quot; con
          permiso &quot;Lector&quot;. Si no, el público no lo va a poder abrir.
        </span>
        <input
          name="linkCarpetaDrive"
          type="url"
          inputMode="url"
          placeholder="https://drive.google.com/…"
          defaultValue={valoresIniciales?.linkCarpetaDrive ?? ""}
          maxLength={500}
          required
          aria-describedby="ayuda-link-carpeta"
          className={estiloCampo}
        />
      </label>

      <label className="flex flex-col gap-1">
        Link del flipbook en FlipHTML5 (opcional)
        <span id="ayuda-link-flipbook" className="text-sm text-texto/70">
          Si el número está en FlipHTML5, pegá acá su link. Si no, dejalo vacío.
        </span>
        <input
          name="linkFlipbook"
          type="url"
          inputMode="url"
          placeholder="https://online.fliphtml5.com/…"
          defaultValue={valoresIniciales?.linkFlipbook ?? ""}
          maxLength={500}
          aria-describedby="ayuda-link-flipbook"
          className={estiloCampo}
        />
      </label>

      <p aria-live="polite">{progresoSubida}</p>
      <p role="alert">{mensajeError}</p>

      <button
        type="submit"
        disabled={ocupado}
        className="min-h-11 cursor-pointer rounded bg-texto px-4 font-medium text-fondo disabled:cursor-wait disabled:opacity-60"
      >
        {guardando ? "Guardando…" : textoBoton}
      </button>
    </form>
  );
}
