"use client";

import {
  startTransition,
  useActionState,
  useEffect,
  useRef,
  useState,
  type FormEvent,
} from "react";
import type { EstadoFormularioNoticia } from "@/app/admin/(panel)/noticias/acciones";
import { TIPOS_MIME_POR_TIPO } from "@/lib/archivos";
import { ErrorImagen, prepararYSubirImagen } from "@/lib/imagen-navegador";
import { LARGO_MAXIMO_TEXTO_NOTICIA } from "@/lib/validaciones";
import { Boton } from "./boton";
import { estiloAyuda, estiloCampo, estiloCuadroTexto, estiloEtiqueta, estiloGrupo, estiloTituloGrupo } from "./estilos-panel";
import { MensajeError, MensajeProgreso } from "./piezas-panel";
import { SelectorArchivo } from "./selector-archivo";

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


export function FormularioNoticia({ accion, valoresIniciales, fechaPorDefecto, textoBoton }: Props) {
  const [estado, guardar, guardando] = useActionState(accion, {});
  const [largoTexto, setLargoTexto] = useState(valoresIniciales?.texto.length ?? 0);
  // Imagen recién elegida, todavía sin subir (el selector muestra su miniatura).
  const [imagenNueva, setImagenNueva] = useState<{ archivo: File }>();
  const [errorLocal, setErrorLocal] = useState<string>();
  const [progresoSubida, setProgresoSubida] = useState<string>();
  // Si el guardado falla, al reintentar se reutiliza la imagen ya subida.
  const urlsYaSubidas = useRef(new Map<File, string>());
  // Si el servidor rechazó la imagen, ya la borró de Blob: hay que olvidarla
  // para que el próximo intento la suba de nuevo.
  useEffect(() => {
    if (estado.imagenRechazada) urlsYaSubidas.current.clear();
  }, [estado]);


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

      <label className={`${estiloEtiqueta} sm:max-w-56`}>
        Fecha
        <input
          name="fecha"
          type="date"
          defaultValue={valoresIniciales?.fecha ?? fechaPorDefecto}
          required
          className={estiloCampo}
        />
      </label>

      <SelectorArchivo
        tipo="imagen"
        titulo="Imagen"
        tiposAceptados={TIPOS_MIME_POR_TIPO.noticia}
        disabled={ocupado}
        imagenActualUrl={valoresIniciales?.imagenUrl}
        alElegir={(archivos) => setImagenNueva(archivos[0] ? { archivo: archivos[0] } : undefined)}
      />

      <label className={estiloEtiqueta}>
        <span>Texto corto <span className={estiloAyuda}>(opcional)</span></span>
        <textarea
          name="texto"
          defaultValue={valoresIniciales?.texto}
          maxLength={LARGO_MAXIMO_TEXTO_NOTICIA}
          rows={4}
          onChange={(evento) => setLargoTexto(evento.target.value.length)}
          className={estiloCuadroTexto}
        />
        <span className={estiloAyuda}>
          {largoTexto} de {LARGO_MAXIMO_TEXTO_NOTICIA} caracteres.
        </span>
      </label>

      <label className={estiloEtiqueta}>
        <span>Link <span className={estiloAyuda}>(opcional)</span></span>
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

      {/* Casilla con los colores del sitio: borde de acento y, marcada, rellena con la tilde. */}
      <label className="flex min-h-11 cursor-pointer items-center gap-3 self-start font-semibold">
        <span className="relative inline-flex h-6 w-6 shrink-0">
          <input
            name="destacada"
            type="checkbox"
            value="si"
            defaultChecked={valoresIniciales?.destacada ?? false}
            className="peer h-6 w-6 cursor-pointer appearance-none rounded-sm border-2 border-acento/70 bg-superficie-alta transition-colors hover:border-acento checked:border-acento checked:bg-acento"
          />
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            className="pointer-events-none absolute inset-0 m-auto h-4 w-4 text-sobre-acento opacity-0 peer-checked:opacity-100"
            fill="none"
            stroke="currentColor"
            strokeWidth="3.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="m5 12.5 4.5 4.5L19 7.5" />
          </svg>
        </span>
        Destacar en el inicio
      </label>

      <MensajeProgreso>{progresoSubida}</MensajeProgreso>
      <MensajeError>{mensajeError}</MensajeError>

      <Boton type="submit" variante="principal" disabled={ocupado} className="self-start sm:min-w-56">
        {ocupado ? "Guardando…" : textoBoton}
      </Boton>
    </form>
  );
}
