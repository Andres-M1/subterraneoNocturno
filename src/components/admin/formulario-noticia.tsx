"use client";

import Image from "next/image";
import {
  startTransition,
  useActionState,
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
} from "react";
import type { EstadoFormularioNoticia } from "@/app/admin/(panel)/noticias/acciones";
import { TIPOS_MIME_POR_TIPO } from "@/lib/archivos";
import { ErrorImagen, miniaturaDeImagen, prepararYSubirImagen } from "@/lib/imagen-navegador";
import { LARGO_MAXIMO_TEXTO_NOTICIA } from "@/lib/validaciones";

type AccionNoticia = (
  estadoAnterior: EstadoFormularioNoticia,
  formulario: FormData,
) => Promise<EstadoFormularioNoticia>;

type ValoresIniciales = {
  id: string;
  titulo: string;
  fecha: string; // AAAA-MM-DD
  texto: string;
  link: string;
  imagenUrl: string;
  destacada: boolean;
};

type Props = {
  accion: AccionNoticia;
  valoresIniciales?: ValoresIniciales;
  // Para una noticia nueva: la fecha de hoy en Argentina (AAAA-MM-DD).
  fechaPorDefecto: string;
  textoBoton: string;
};

const estiloCampo = "min-h-11 rounded border border-texto/40 bg-transparent px-3 text-base";
const estiloAyuda = "text-sm text-texto/70";
const estiloBotonChico =
  "inline-flex min-h-11 cursor-pointer items-center rounded border border-texto/40 px-4 hover:border-texto";

export function FormularioNoticia({ accion, valoresIniciales, fechaPorDefecto, textoBoton }: Props) {
  const [estado, guardar, guardando] = useActionState(accion, {});
  const [largoTexto, setLargoTexto] = useState(valoresIniciales?.texto.length ?? 0);
  // Imagen recién elegida, todavía sin subir (con su miniatura para mostrarla).
  const [imagenNueva, setImagenNueva] = useState<{ archivo: File; miniatura: string }>();
  const [errorLocal, setErrorLocal] = useState<string>();
  const [progresoSubida, setProgresoSubida] = useState<string>();
  // Si el guardado falla, al reintentar se reutiliza la imagen ya subida.
  const urlsYaSubidas = useRef(new Map<File, string>());
  // Si el servidor rechazó la imagen, ya la borró de Blob: hay que olvidarla
  // para que el próximo intento la suba de nuevo.
  useEffect(() => {
    if (estado.imagenRechazada) urlsYaSubidas.current.clear();
  }, [estado]);

  async function elegirImagen(evento: ChangeEvent<HTMLInputElement>) {
    const entrada = evento.currentTarget;
    const archivo = entrada.files?.[0];
    // Se vacía para poder volver a elegir el mismo archivo.
    entrada.value = "";
    if (!archivo) return;
    setErrorLocal(undefined);

    if (!TIPOS_MIME_POR_TIPO.noticia.includes(archivo.type)) {
      setErrorLocal("La imagen tiene que ser JPG, PNG o WebP.");
      return;
    }
    try {
      setImagenNueva({ archivo, miniatura: await miniaturaDeImagen(archivo) });
    } catch (error) {
      setErrorLocal(error instanceof ErrorImagen ? error.message : "No se pudo leer la imagen.");
    }
  }

  async function subirImagen(archivo: File) {
    const urlGuardada = urlsYaSubidas.current.get(archivo);
    if (urlGuardada) return urlGuardada;

    setProgresoSubida("Preparando la imagen…");
    const url = await prepararYSubirImagen(archivo, "noticia", (porcentaje) =>
      setProgresoSubida(`Subiendo la imagen: ${porcentaje} %`),
    );
    urlsYaSubidas.current.set(archivo, url);
    return url;
  }

  async function alEnviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    setErrorLocal(undefined);
    const formulario = new FormData(evento.currentTarget);

    // Si no se eligió otra, se mantiene la actual: no se sube ni se vuelve a verificar.
    let imagenUrl = valoresIniciales?.imagenUrl;
    if (imagenNueva) {
      // La imagen no viaja a nuestro servidor: va directo a Blob.
      try {
        imagenUrl = await subirImagen(imagenNueva.archivo);
      } catch (error) {
        console.error(error);
        setErrorLocal(
          error instanceof ErrorImagen ? error.message : "No se pudo subir la imagen. Probá de nuevo.",
        );
        return;
      } finally {
        setProgresoSubida(undefined);
      }
    } else if (!imagenUrl) {
      setErrorLocal("Falta elegir la imagen.");
      return;
    }

    formulario.set("imagenUrl", imagenUrl);
    startTransition(() => guardar(formulario));
  }

  const ocupado = guardando || progresoSubida !== undefined;
  const mensajeError = errorLocal ?? estado.error;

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

      <label className="flex flex-col gap-1 sm:max-w-56">
        Fecha
        <input
          name="fecha"
          type="date"
          defaultValue={valoresIniciales?.fecha ?? fechaPorDefecto}
          required
          className={estiloCampo}
        />
      </label>

      <fieldset className="flex flex-col gap-3 rounded border border-texto/20 p-4">
        <legend className="px-1">Imagen</legend>
        <p className={estiloAyuda}>JPG, PNG o WebP: se achica sola antes de subirla.</p>

        {imagenNueva ? (
          <>
            {/* Miniatura local (data:), todavía sin subir: next/image no la acepta. */}
            <img
              src={imagenNueva.miniatura}
              alt="Imagen nueva elegida"
              className="h-40 w-auto self-start rounded bg-black object-contain"
            />
            <p className={estiloAyuda}>Imagen nueva: se sube al guardar.</p>
          </>
        ) : (
          valoresIniciales && (
            <Image
              src={valoresIniciales.imagenUrl}
              alt="Imagen actual"
              width={160}
              height={160}
              className="h-40 w-auto self-start rounded bg-black object-contain"
            />
          )
        )}

        <div className="flex flex-wrap gap-2">
          <label
            className={`${estiloBotonChico} focus-within:outline-2 focus-within:outline-texto ${
              ocupado ? "pointer-events-none opacity-60" : ""
            }`}
          >
            {imagenNueva || valoresIniciales ? "Cambiar imagen" : "Elegir imagen"}
            <input
              type="file"
              accept={TIPOS_MIME_POR_TIPO.noticia.join(",")}
              onChange={elegirImagen}
              disabled={ocupado}
              className="sr-only"
            />
          </label>
          {imagenNueva && valoresIniciales && (
            <button
              type="button"
              onClick={() => setImagenNueva(undefined)}
              disabled={ocupado}
              className={estiloBotonChico}
            >
              Dejar la actual
            </button>
          )}
        </div>
      </fieldset>

      <label className="flex flex-col gap-1">
        Texto corto (opcional)
        <textarea
          name="texto"
          defaultValue={valoresIniciales?.texto}
          maxLength={LARGO_MAXIMO_TEXTO_NOTICIA}
          rows={4}
          onChange={(evento) => setLargoTexto(evento.target.value.length)}
          className={`${estiloCampo} py-2`}
        />
        <span className={estiloAyuda}>
          {largoTexto} de {LARGO_MAXIMO_TEXTO_NOTICIA} caracteres.
        </span>
      </label>

      <label className="flex flex-col gap-1">
        Link (opcional)
        <span className={estiloAyuda}>
          Para leer más o comprar entradas. Copiá la dirección completa, que empieza con https://
        </span>
        <input
          name="link"
          type="url"
          inputMode="url"
          defaultValue={valoresIniciales?.link}
          maxLength={500}
          placeholder="https://"
          autoComplete="off"
          className={estiloCampo}
        />
      </label>

      <label className="flex min-h-11 cursor-pointer items-center gap-3">
        <input
          name="destacada"
          type="checkbox"
          value="si"
          defaultChecked={valoresIniciales?.destacada ?? false}
          className="h-5 w-5 accent-acento"
        />
        Destacar en el inicio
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
