"use client";

import {
  startTransition,
  useActionState,
  useEffect,
  useRef,
  useState,
  type FormEvent,
} from "react";
import type { EstadoFormularioRecital } from "@/app/admin/(panel)/agenda/acciones";
import { TIPOS_MIME_POR_TIPO } from "@/lib/archivos";
import { ErrorImagen, prepararYSubirImagen } from "@/lib/imagen-navegador";

type AccionRecital = (
  estadoAnterior: EstadoFormularioRecital,
  formulario: FormData,
) => Promise<EstadoFormularioRecital>;

type ValoresIniciales = {
  id: string;
  titulo: string;
  fecha: string; // AAAA-MM-DD
  hora: string | null;
  lugar: string;
  ciudad: string;
  flyerUrl: string;
  linkEntradas: string | null;
};

type Props = {
  accion: AccionRecital;
  valoresIniciales?: ValoresIniciales;
  textoBoton: string;
};

const estiloCampo = "min-h-11 rounded border border-texto/40 bg-transparent px-3 text-base";
const estiloAyuda = "text-sm text-texto/70";

export function FormularioRecital({ accion, valoresIniciales, textoBoton }: Props) {
  const esEdicion = Boolean(valoresIniciales);
  const [estado, guardar, guardando] = useActionState(accion, {});
  const [errorSubida, setErrorSubida] = useState<string>();
  const [progresoSubida, setProgresoSubida] = useState<string>();
  // Si el guardado falla, al reintentar se reutiliza el flyer ya subido.
  const urlsYaSubidas = useRef(new Map<File, string>());
  // Si el servidor rechazó la imagen, ya la borró de Blob: hay que olvidarla
  // para que el próximo intento la suba de nuevo.
  useEffect(() => {
    if (estado.imagenRechazada) urlsYaSubidas.current.clear();
  }, [estado]);

  async function subirFlyer(archivo: File) {
    const urlGuardada = urlsYaSubidas.current.get(archivo);
    if (urlGuardada) return urlGuardada;

    setProgresoSubida("Preparando el flyer…");
    const url = await prepararYSubirImagen(archivo, "flyer", (porcentaje) =>
      setProgresoSubida(`Subiendo el flyer: ${porcentaje} %`),
    );
    urlsYaSubidas.current.set(archivo, url);
    return url;
  }

  async function alEnviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    setErrorSubida(undefined);
    const formulario = new FormData(evento.currentTarget);

    // El flyer no viaja a nuestro servidor: va directo a Blob.
    const archivoFlyer = formulario.get("archivoFlyer") as File | null;
    formulario.delete("archivoFlyer");
    let flyerUrl = valoresIniciales?.flyerUrl;

    if (archivoFlyer && archivoFlyer.size > 0) {
      try {
        flyerUrl = await subirFlyer(archivoFlyer);
      } catch (error) {
        console.error(error);
        setErrorSubida(
          error instanceof ErrorImagen ? error.message : "No se pudo subir el flyer. Probá de nuevo.",
        );
        return;
      } finally {
        setProgresoSubida(undefined);
      }
    } else if (!flyerUrl) {
      setErrorSubida("Falta elegir el flyer.");
      return;
    }

    formulario.set("flyerUrl", flyerUrl);
    startTransition(() => guardar(formulario));
  }

  const ocupado = guardando || progresoSubida !== undefined;
  const mensajeError = errorSubida ?? estado.error;

  return (
    <form onSubmit={alEnviar} className="flex flex-col gap-5">
      {valoresIniciales && <input type="hidden" name="id" value={valoresIniciales.id} />}

      <label className="flex flex-col gap-1">
        Bandas o título del recital
        <span id="ayuda-titulo-recital" className={estiloAyuda}>
          Por ejemplo: Banda Uno + Banda Dos.
        </span>
        <input
          name="titulo"
          defaultValue={valoresIniciales?.titulo}
          maxLength={200}
          required
          aria-describedby="ayuda-titulo-recital"
          className={estiloCampo}
        />
      </label>

      <div className="grid grid-cols-2 gap-4">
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
        <label className="flex flex-col gap-1">
          Hora (opcional)
          <input
            name="hora"
            type="time"
            defaultValue={valoresIniciales?.hora ?? ""}
            className={estiloCampo}
          />
        </label>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="flex flex-col gap-1">
          Lugar
          <input
            name="lugar"
            defaultValue={valoresIniciales?.lugar}
            maxLength={200}
            required
            className={estiloCampo}
          />
        </label>
        <label className="flex flex-col gap-1">
          Ciudad
          <input
            name="ciudad"
            defaultValue={valoresIniciales?.ciudad}
            maxLength={100}
            required
            className={estiloCampo}
          />
        </label>
      </div>

      <label className="flex flex-col gap-1">
        Flyer (JPG, PNG o WebP; se achica solo antes de subirlo)
        {esEdicion && <span className={estiloAyuda}>Dejalo vacío para mantener el actual.</span>}
        <input
          name="archivoFlyer"
          type="file"
          accept={TIPOS_MIME_POR_TIPO.flyer.join(",")}
          required={!esEdicion}
          className="min-h-11 py-2"
        />
      </label>

      <label className="flex flex-col gap-1">
        Link para comprar entradas (opcional)
        <span id="ayuda-link-entradas" className={estiloAyuda}>
          Copiá el link de la página de venta. Si no hay, dejalo vacío.
        </span>
        <input
          name="linkEntradas"
          type="url"
          inputMode="url"
          placeholder="https://…"
          defaultValue={valoresIniciales?.linkEntradas ?? ""}
          maxLength={500}
          aria-describedby="ayuda-link-entradas"
          className={estiloCampo}
        />
      </label>

      <p aria-live="polite">{progresoSubida}</p>
      <p role="alert" className="text-peligro">{mensajeError}</p>

      <button
        type="submit"
        disabled={ocupado}
        className="min-h-11 cursor-pointer rounded bg-acento px-4 font-medium text-fondo disabled:cursor-wait disabled:opacity-60"
      >
        {guardando ? "Guardando…" : textoBoton}
      </button>
    </form>
  );
}
