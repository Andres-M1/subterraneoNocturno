"use client";

import {
  startTransition,
  useActionState,
  useEffect,
  useRef,
  useState,
  type FormEvent,
} from "react";
import type { EstadoFormularioBanda } from "@/app/admin/(panel)/bandas/acciones";
import { TIPOS_MIME_POR_TIPO } from "@/lib/archivos";
import { ErrorImagen, prepararYSubirImagen } from "@/lib/imagen-navegador";
import { normalizarNombreBanda } from "@/lib/nombres-bandas";

type AccionBanda = (
  estadoAnterior: EstadoFormularioBanda,
  formulario: FormData,
) => Promise<EstadoFormularioBanda>;

type ValoresIniciales = {
  id: string;
  nombre: string;
  imagenUrl: string;
  pais: string;
  genero: string;
  descripcion: string;
  linkInstagram: string | null;
  linkBandcamp: string | null;
  linkSpotify: string | null;
  linkYoutube: string | null;
  linkSitioWeb: string | null;
};

type Props = {
  accion: AccionBanda;
  valoresIniciales?: ValoresIniciales;
  textoBoton: string;
  // Bandas ya cargadas, para avisar de un nombre repetido mientras se escribe.
  // El servidor lo vuelve a comprobar al guardar.
  bandasExistentes: { id: string; nombre: string }[];
};

const estiloCampo = "min-h-11 rounded border border-texto/40 bg-transparent px-3 text-base";
const estiloAyuda = "text-sm text-texto/70";

const CAMPOS_LINKS = [
  { nombre: "linkInstagram", etiqueta: "Instagram", ejemplo: "https://www.instagram.com/…" },
  { nombre: "linkBandcamp", etiqueta: "Bandcamp", ejemplo: "https://nombre.bandcamp.com" },
  { nombre: "linkSpotify", etiqueta: "Spotify", ejemplo: "https://open.spotify.com/artist/…" },
  { nombre: "linkYoutube", etiqueta: "YouTube", ejemplo: "https://www.youtube.com/…" },
  { nombre: "linkSitioWeb", etiqueta: "Sitio web", ejemplo: "https://…" },
] as const;

export function FormularioBanda({
  accion,
  valoresIniciales,
  textoBoton,
  bandasExistentes,
}: Props) {
  const esEdicion = Boolean(valoresIniciales);
  const [estado, guardar, guardando] = useActionState(accion, {});
  const [errorSubida, setErrorSubida] = useState<string>();
  const [progresoSubida, setProgresoSubida] = useState<string>();
  const [nombreRepetido, setNombreRepetido] = useState<string>();
  // Si el guardado falla, al reintentar se reutiliza la imagen ya subida.
  const urlsYaSubidas = useRef(new Map<File, string>());
  // Si el servidor rechazó la imagen, ya la borró de Blob: hay que olvidarla
  // para que el próximo intento la suba de nuevo.
  useEffect(() => {
    if (estado.imagenRechazada) urlsYaSubidas.current.clear();
  }, [estado]);

  function revisarNombre(nombre: string) {
    const normalizado = normalizarNombreBanda(nombre);
    const repetida = bandasExistentes.find(
      (banda) =>
        banda.id !== valoresIniciales?.id && normalizarNombreBanda(banda.nombre) === normalizado,
    );
    setNombreRepetido(normalizado && repetida ? repetida.nombre : undefined);
  }

  async function subirImagen(archivo: File) {
    const urlGuardada = urlsYaSubidas.current.get(archivo);
    if (urlGuardada) return urlGuardada;

    setProgresoSubida("Preparando la imagen…");
    const url = await prepararYSubirImagen(archivo, "banda", (porcentaje) =>
      setProgresoSubida(`Subiendo la imagen: ${porcentaje} %`),
    );
    urlsYaSubidas.current.set(archivo, url);
    return url;
  }

  async function alEnviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    setErrorSubida(undefined);
    const formulario = new FormData(evento.currentTarget);

    // La imagen no viaja a nuestro servidor: va directo a Blob.
    const archivoImagen = formulario.get("archivoImagen") as File | null;
    formulario.delete("archivoImagen");
    let imagenUrl = valoresIniciales?.imagenUrl;

    if (archivoImagen && archivoImagen.size > 0) {
      try {
        imagenUrl = await subirImagen(archivoImagen);
      } catch (error) {
        console.error(error);
        setErrorSubida(
          error instanceof ErrorImagen ? error.message : "No se pudo subir la imagen. Probá de nuevo.",
        );
        return;
      } finally {
        setProgresoSubida(undefined);
      }
    } else if (!imagenUrl) {
      setErrorSubida("Falta elegir el logo o la foto.");
      return;
    }

    formulario.set("imagenUrl", imagenUrl);
    startTransition(() => guardar(formulario));
  }

  const ocupado = guardando || progresoSubida !== undefined;
  const mensajeError = errorSubida ?? estado.error;

  return (
    <form onSubmit={alEnviar} className="flex flex-col gap-5">
      {valoresIniciales && <input type="hidden" name="id" value={valoresIniciales.id} />}

      <label className="flex flex-col gap-1">
        Nombre de la banda
        <input
          name="nombre"
          defaultValue={valoresIniciales?.nombre}
          maxLength={120}
          required
          onChange={(evento) => revisarNombre(evento.target.value)}
          aria-describedby="aviso-nombre-repetido"
          className={estiloCampo}
        />
        <span id="aviso-nombre-repetido" aria-live="polite" className="text-sm text-peligro">
          {nombreRepetido &&
            `Ya existe una banda llamada «${nombreRepetido}». Si es la misma, editá esa.`}
        </span>
      </label>

      <label className="flex flex-col gap-1">
        Logo o foto (JPG, PNG o WebP; se achica sola antes de subirla)
        {esEdicion && <span className={estiloAyuda}>Dejalo vacío para mantener la actual.</span>}
        <input
          name="archivoImagen"
          type="file"
          accept={TIPOS_MIME_POR_TIPO.banda.join(",")}
          required={!esEdicion}
          className="min-h-11 py-2"
        />
      </label>

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="flex flex-col gap-1">
          País
          <input
            name="pais"
            defaultValue={valoresIniciales?.pais}
            maxLength={80}
            required
            className={estiloCampo}
          />
        </label>
        <label className="flex flex-col gap-1">
          Género
          <input
            name="genero"
            defaultValue={valoresIniciales?.genero}
            maxLength={80}
            placeholder="Por ejemplo: Thrash metal"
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
          maxLength={5000}
          rows={6}
          required
          className="rounded border border-texto/40 bg-transparent px-3 py-2 text-base"
        />
      </label>

      <fieldset className="flex flex-col gap-4 rounded border border-texto/20 p-4">
        <legend className="px-1">Links (todos opcionales)</legend>
        <p className={estiloAyuda}>
          Copiá cada link entero desde el navegador. Los que dejes vacíos no aparecen en la web.
        </p>
        {CAMPOS_LINKS.map((campo) => (
          <label key={campo.nombre} className="flex flex-col gap-1">
            {campo.etiqueta}
            <input
              name={campo.nombre}
              type="url"
              inputMode="url"
              placeholder={campo.ejemplo}
              defaultValue={valoresIniciales?.[campo.nombre] ?? ""}
              maxLength={500}
              className={estiloCampo}
            />
          </label>
        ))}
      </fieldset>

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
