"use client";

import Image from "next/image";
import {
  startTransition,
  useActionState,
  useEffect,
  useId,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
} from "react";
import type { EstadoFormularioResena } from "@/app/admin/(panel)/resenas/acciones";
import { TIPOS_MIME_POR_TIPO } from "@/lib/archivos";
import { ErrorImagen, miniaturaDeImagen, prepararYSubirImagen } from "@/lib/imagen-navegador";
import { compararNombres, normalizarNombreBanda } from "@/lib/nombres-bandas";
import { ANIO_MINIMO_DISCO } from "@/lib/validaciones";

type AccionResena = (
  estadoAnterior: EstadoFormularioResena,
  formulario: FormData,
) => Promise<EstadoFormularioResena>;

type ValoresIniciales = {
  id: string;
  banda: string;
  disco: string;
  anio: number;
  pais: string;
  imagenUrl: string;
};

type Props = {
  accion: AccionResena;
  valoresIniciales?: ValoresIniciales;
  textoBoton: string;
  // Bandas cargadas: se sugieren al escribir y completan el país.
  bandasExistentes: { nombre: string; pais: string }[];
  anioMaximo: number;
};

const estiloCampo = "min-h-11 rounded border border-texto/40 bg-transparent px-3 text-base";
const estiloAyuda = "text-sm text-texto/70";
const estiloBotonChico =
  "inline-flex min-h-11 cursor-pointer items-center rounded border border-texto/40 px-4 hover:border-texto";

export function FormularioResena({
  accion,
  valoresIniciales,
  textoBoton,
  bandasExistentes,
  anioMaximo,
}: Props) {
  const idListaBandas = useId();
  const [estado, guardar, guardando] = useActionState(accion, {});
  const [pais, setPais] = useState(valoresIniciales?.pais ?? "");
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

  const mensajeAnioInvalido = `El año tiene que tener 4 números, entre ${ANIO_MINIMO_DISCO} y ${anioMaximo}.`;

  // Si la banda escrita ya está cargada, se completa su país (se puede cambiar).
  function alCambiarBanda(nombre: string) {
    const normalizado = normalizarNombreBanda(nombre);
    const bandaCargada = bandasExistentes.find(
      (banda) => normalizarNombreBanda(banda.nombre) === normalizado,
    );
    if (normalizado && bandaCargada) setPais(bandaCargada.pais);
  }

  async function elegirImagen(evento: ChangeEvent<HTMLInputElement>) {
    const entrada = evento.currentTarget;
    const archivo = entrada.files?.[0];
    // Se vacía para poder volver a elegir el mismo archivo.
    entrada.value = "";
    if (!archivo) return;
    setErrorLocal(undefined);

    if (!TIPOS_MIME_POR_TIPO.resena.includes(archivo.type)) {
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
    const url = await prepararYSubirImagen(archivo, "resena", (porcentaje) =>
      setProgresoSubida(`Subiendo la imagen: ${porcentaje} %`),
    );
    urlsYaSubidas.current.set(archivo, url);
    return url;
  }

  async function alEnviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    setErrorLocal(undefined);
    const formulario = new FormData(evento.currentTarget);

    const anio = String(formulario.get("anio") ?? "").trim();
    if (!/^\d{4}$/.test(anio) || Number(anio) < ANIO_MINIMO_DISCO || Number(anio) > anioMaximo) {
      setErrorLocal(mensajeAnioInvalido);
      return;
    }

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
  const nombresOrdenados = bandasExistentes.map((banda) => banda.nombre).sort(compararNombres);

  return (
    <form onSubmit={alEnviar} className="flex flex-col gap-5">
      {valoresIniciales && <input type="hidden" name="id" value={valoresIniciales.id} />}

      <label className="flex flex-col gap-1">
        Banda
        <span className={estiloAyuda}>
          Al escribir aparecen las bandas ya cargadas. También podés poner una que no esté.
        </span>
        <input
          name="banda"
          list={idListaBandas}
          defaultValue={valoresIniciales?.banda}
          maxLength={120}
          autoComplete="off"
          required
          onChange={(evento) => alCambiarBanda(evento.target.value)}
          className={estiloCampo}
        />
        <datalist id={idListaBandas}>
          {nombresOrdenados.map((nombre) => (
            <option key={nombre} value={nombre} />
          ))}
        </datalist>
      </label>

      <label className="flex flex-col gap-1">
        Disco
        <input
          name="disco"
          defaultValue={valoresIniciales?.disco}
          maxLength={200}
          required
          className={estiloCampo}
        />
      </label>

      <div className="grid gap-4 sm:grid-cols-[10rem_1fr]">
        <label className="flex flex-col gap-1">
          Año
          <input
            name="anio"
            type="text"
            inputMode="numeric"
            autoComplete="off"
            maxLength={4}
            placeholder="Ej.: 1986"
            defaultValue={valoresIniciales?.anio}
            required
            // Solo números: lo demás se borra al escribir.
            onChange={(evento) => {
              evento.target.value = evento.target.value.replace(/\D/g, "");
            }}
            className={estiloCampo}
          />
        </label>
        <label className="flex flex-col gap-1">
          País
          <input
            name="pais"
            value={pais}
            onChange={(evento) => setPais(evento.target.value)}
            maxLength={80}
            required
            className={estiloCampo}
          />
        </label>
      </div>

      <fieldset className="flex flex-col gap-3 rounded border border-texto/20 p-4">
        <legend className="px-1">Imagen</legend>
        <p className={estiloAyuda}>
          La portada del disco con la reseña. JPG, PNG o WebP: se achica sola antes de subirla.
        </p>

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
              accept={TIPOS_MIME_POR_TIPO.resena.join(",")}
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
