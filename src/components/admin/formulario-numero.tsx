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
  type TipoArchivo,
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
  pdfUrl: string;
  portadaUrl: string;
  linkDescarga: string | null;
};

type Props = {
  accion: AccionNumero;
  valoresIniciales?: ValoresIniciales;
  textoBoton: string;
};

const NOMBRE_ARCHIVO: Record<TipoArchivo, string> = {
  pdf: "el PDF",
  portada: "la portada",
};

const estiloCampo =
  "min-h-11 rounded border border-texto/40 bg-transparent px-3 text-base";

export function FormularioNumero({ accion, valoresIniciales, textoBoton }: Props) {
  const esEdicion = Boolean(valoresIniciales);
  const [estado, guardar, guardando] = useActionState(accion, {});
  const [errorSubida, setErrorSubida] = useState<string>();
  const [progresoSubida, setProgresoSubida] = useState<string>();
  // Si el guardado falla (por ejemplo, número repetido), al reintentar
  // se reutilizan los archivos ya subidos en vez de subirlos otra vez.
  const urlsYaSubidas = useRef(new Map<File, string>());

  function problemaDelArchivo(archivo: File, tipo: TipoArchivo) {
    if (!TIPOS_MIME_POR_TIPO[tipo].includes(archivo.type)) {
      return tipo === "pdf"
        ? "El archivo tiene que ser un PDF."
        : "La portada tiene que ser JPG, PNG o WebP.";
    }
    if (archivo.size > TAMANO_MAXIMO_POR_TIPO[tipo]) {
      return `${NOMBRE_ARCHIVO[tipo]} pesa más de ${textoTamanoMaximo(tipo)}.`;
    }
  }

  async function subirArchivo(archivo: File, tipo: TipoArchivo) {
    const urlGuardada = urlsYaSubidas.current.get(archivo);
    if (urlGuardada) return urlGuardada;

    const blobSubido = await upload(rutaParaArchivo(tipo, archivo.type), archivo, {
      access: "public",
      handleUploadUrl: "/api/subida",
      contentType: archivo.type,
      // En partes: más rápido y con reintentos para los PDF grandes.
      multipart: tipo === "pdf",
      onUploadProgress: ({ percentage }) =>
        setProgresoSubida(
          `Subiendo ${NOMBRE_ARCHIVO[tipo]}: ${Math.round(percentage)} %`,
        ),
    });
    urlsYaSubidas.current.set(archivo, blobSubido.url);
    return blobSubido.url;
  }

  async function alEnviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    setErrorSubida(undefined);
    const formulario = new FormData(evento.currentTarget);

    // Los archivos no viajan a nuestro servidor: van directo a Blob.
    const archivos: Record<TipoArchivo, File | null> = {
      pdf: formulario.get("archivoPdf") as File | null,
      portada: formulario.get("archivoPortada") as File | null,
    };
    formulario.delete("archivoPdf");
    formulario.delete("archivoPortada");

    const urls: Record<TipoArchivo, string | undefined> = {
      pdf: valoresIniciales?.pdfUrl,
      portada: valoresIniciales?.portadaUrl,
    };

    for (const tipo of ["portada", "pdf"] as const) {
      const archivo = archivos[tipo];
      if (!archivo || archivo.size === 0) {
        if (!urls[tipo]) {
          setErrorSubida(`Falta elegir ${NOMBRE_ARCHIVO[tipo]}.`);
          return;
        }
        continue;
      }
      const problema = problemaDelArchivo(archivo, tipo);
      if (problema) {
        setErrorSubida(problema);
        return;
      }
      try {
        urls[tipo] = await subirArchivo(archivo, tipo);
      } catch (error) {
        console.error(error);
        setErrorSubida(`No se pudo subir ${NOMBRE_ARCHIVO[tipo]}. Probá de nuevo.`);
        return;
      } finally {
        setProgresoSubida(undefined);
      }
    }

    formulario.set("pdfUrl", urls.pdf ?? "");
    formulario.set("portadaUrl", urls.portada ?? "");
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
        PDF (hasta {textoTamanoMaximo("pdf")})
        {esEdicion && (
          <span className="text-sm text-texto/70">Dejalo vacío para mantener el actual.</span>
        )}
        <input
          name="archivoPdf"
          type="file"
          accept="application/pdf"
          required={!esEdicion}
          className="min-h-11 py-2"
        />
      </label>

      <label className="flex flex-col gap-1">
        Link de descarga en Google Drive (opcional, PDF o zip)
        <span id="ayuda-link-descarga" className="text-sm text-texto/70">
          Compartilo como Cualquier persona con el enlace, Lector.
        </span>
        <input
          name="linkDescarga"
          type="url"
          inputMode="url"
          placeholder="https://drive.google.com/…"
          pattern="https://drive\.google\.com/.*"
          defaultValue={valoresIniciales?.linkDescarga ?? ""}
          maxLength={500}
          aria-describedby="ayuda-link-descarga"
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
