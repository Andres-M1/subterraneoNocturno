"use client";

import {
  startTransition,
  useActionState,
  useEffect,
  useRef,
  useState,
  type FormEvent,
} from "react";
import type { EstadoFormularioNumero } from "@/app/admin/acciones";
import { TIPOS_MIME_POR_TIPO } from "@/lib/archivos";
import { ErrorImagen, prepararYSubirImagen } from "@/lib/imagen-navegador";
import { Boton } from "./boton";
import { estiloAyuda, estiloCampo, estiloCuadroTexto, estiloEtiqueta } from "./estilos-panel";
import { MensajeError, MensajeProgreso } from "./piezas-panel";
import { SelectorArchivo } from "./selector-archivo";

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


export function FormularioNumero({ accion, valoresIniciales, textoBoton }: Props) {
  const esEdicion = Boolean(valoresIniciales);
  const [estado, guardar, guardando] = useActionState(accion, {});
  const [errorSubida, setErrorSubida] = useState<string>();
  const [progresoSubida, setProgresoSubida] = useState<string>();
  // Si el guardado falla (por ejemplo, número repetido), al reintentar
  // se reutiliza la portada ya subida en vez de subirla otra vez.
  const urlsYaSubidas = useRef(new Map<File, string>());
  // Si el servidor rechazó la imagen, ya la borró de Blob: hay que olvidarla
  // para que el próximo intento la suba de nuevo.
  useEffect(() => {
    if (estado.imagenRechazada) urlsYaSubidas.current.clear();
  }, [estado]);

  // Se achica en el navegador antes de subirla (ver imagen-navegador.ts).
  async function subirPortada(archivo: File) {
    const urlGuardada = urlsYaSubidas.current.get(archivo);
    if (urlGuardada) return urlGuardada;

    setProgresoSubida("Preparando la portada…");
    const url = await prepararYSubirImagen(archivo, "portada", (porcentaje) =>
      setProgresoSubida(`Subiendo la portada: ${porcentaje} %`),
    );
    urlsYaSubidas.current.set(archivo, url);
    return url;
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
      try {
        portadaUrl = await subirPortada(archivoPortada);
      } catch (error) {
        console.error(error);
        setErrorSubida(
          error instanceof ErrorImagen
            ? error.message
            : "No se pudo subir la portada. Probá de nuevo.",
        );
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

      <label className={estiloEtiqueta}>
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
        <label className={estiloEtiqueta}>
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
        <label className={estiloEtiqueta}>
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

      <label className={estiloEtiqueta}>
        <span>
          Descripción <span className={estiloAyuda}>(opcional)</span>
        </span>
        <textarea
          name="descripcion"
          defaultValue={valoresIniciales?.descripcion}
          maxLength={2000}
          rows={4}
          className={estiloCuadroTexto}
        />
      </label>

      <SelectorArchivo
        tipo="imagen"
        titulo="Portada"
        name="archivoPortada"
        tiposAceptados={TIPOS_MIME_POR_TIPO.portada}
        required={!esEdicion}
        disabled={ocupado}
        imagenActualUrl={valoresIniciales?.portadaUrl}
      />

      <label className={estiloEtiqueta}>
        Link de Google Drive (PDF o carpeta)
        <span id="ayuda-link-carpeta" className={estiloAyuda}>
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

      <label className={estiloEtiqueta}>
        <span>Link del flipbook en FlipHTML5 <span className={estiloAyuda}>(opcional)</span></span>
        <span id="ayuda-link-flipbook" className={estiloAyuda}>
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

      <MensajeProgreso>{progresoSubida}</MensajeProgreso>
      <MensajeError>{mensajeError}</MensajeError>

      <Boton type="submit" variante="principal" disabled={ocupado} className="self-start sm:min-w-56">
        {ocupado ? "Guardando…" : textoBoton}
      </Boton>
    </form>
  );
}
