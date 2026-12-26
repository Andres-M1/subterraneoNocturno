"use client";

import {
  startTransition,
  useActionState,
  useEffect,
  useRef,
  useState,
  type FormEvent,
} from "react";
import type { EstadoFormularioIlustrador } from "@/app/admin/(panel)/ilustradores/acciones";
import { TIPOS_MIME_POR_TIPO } from "@/lib/archivos";
import { ErrorImagen, prepararYSubirImagen } from "@/lib/imagen-navegador";
import { normalizarNombreBanda } from "@/lib/nombres-bandas";
import { Boton } from "./boton";
import { estiloAyuda, estiloCampo, estiloCuadroTexto, estiloEtiqueta, estiloGrupo, estiloTituloGrupo } from "./estilos-panel";
import { MensajeError, MensajeProgreso } from "./piezas-panel";
import { SelectorArchivo } from "./selector-archivo";

type AccionIlustrador = (
  estadoAnterior: EstadoFormularioIlustrador,
  formulario: FormData,
) => Promise<EstadoFormularioIlustrador>;

type ValoresIniciales = {
  id: string;
  nombre: string;
  imagenUrl: string;
  pais: string;
  descripcion: string;
  linkInstagram: string | null;
  linkSitioWeb: string | null;
};

type Props = {
  accion: AccionIlustrador;
  valoresIniciales?: ValoresIniciales;
  textoBoton: string;
  // Ilustradores ya cargados, para avisar de un nombre repetido mientras se escribe.
  // El servidor lo vuelve a comprobar al guardar.
  ilustradoresExistentes: { id: string; nombre: string }[];
};


const CAMPOS_LINKS = [
  { nombre: "linkInstagram", etiqueta: "Instagram", ejemplo: "https://www.instagram.com/…" },
  { nombre: "linkSitioWeb", etiqueta: "Sitio web", ejemplo: "https://…" },
] as const;

export function FormularioIlustrador({
  accion,
  valoresIniciales,
  textoBoton,
  ilustradoresExistentes,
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
    const repetido = ilustradoresExistentes.find(
      (ilustrador) =>
        ilustrador.id !== valoresIniciales?.id &&
        normalizarNombreBanda(ilustrador.nombre) === normalizado,
    );
    setNombreRepetido(normalizado && repetido ? repetido.nombre : undefined);
  }

  async function subirImagen(archivo: File) {
    const urlGuardada = urlsYaSubidas.current.get(archivo);
    if (urlGuardada) return urlGuardada;

    setProgresoSubida("Preparando la imagen…");
    const url = await prepararYSubirImagen(archivo, "ilustrador", (porcentaje) =>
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
      setErrorSubida("Falta elegir la foto o la imagen.");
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

      <label className={estiloEtiqueta}>
        Nombre del ilustrador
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
            `Ya existe un ilustrador llamado «${nombreRepetido}». Si es el mismo, editá ese.`}
        </span>
      </label>

      <SelectorArchivo
        tipo="imagen"
        titulo="Foto o una obra"
        name="archivoImagen"
        tiposAceptados={TIPOS_MIME_POR_TIPO.ilustrador}
        required={!esEdicion}
        disabled={ocupado}
        imagenActualUrl={valoresIniciales?.imagenUrl}
      />

      <label className={estiloEtiqueta}>
        País
        <input
          name="pais"
          defaultValue={valoresIniciales?.pais}
          maxLength={80}
          required
          className={estiloCampo}
        />
      </label>

      <label className={estiloEtiqueta}>
        Descripción
        <textarea
          name="descripcion"
          defaultValue={valoresIniciales?.descripcion}
          maxLength={5000}
          rows={6}
          required
          className={estiloCuadroTexto}
        />
      </label>

      <fieldset className={estiloGrupo}>
        <legend className={estiloTituloGrupo}>Links</legend>
        <p className={estiloAyuda}>
          Copiá cada link entero desde el navegador. Los que dejes vacíos no aparecen en la web.
        </p>
        {CAMPOS_LINKS.map((campo) => (
          <label key={campo.nombre} className={estiloEtiqueta}>
            <span>
              {campo.etiqueta} <span className={estiloAyuda}>(opcional)</span>
            </span>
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

      <MensajeProgreso>{progresoSubida}</MensajeProgreso>
      <MensajeError>{mensajeError}</MensajeError>

      <Boton type="submit" variante="principal" disabled={ocupado} className="self-start sm:min-w-56">
        {ocupado ? "Guardando…" : textoBoton}
      </Boton>
    </form>
  );
}
