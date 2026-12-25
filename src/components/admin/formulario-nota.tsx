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
import type { EstadoFormularioNota } from "@/app/admin/(panel)/notas/acciones";
import { TextoNota } from "@/components/publico/texto-nota";
import { TIPOS_MIME_POR_TIPO } from "@/lib/archivos";
import { ErrorImagen, miniaturaDeImagen, prepararYSubirImagen } from "@/lib/imagen-navegador";
import { compararNombres } from "@/lib/nombres-bandas";
// Solo el tipo: la librería se carga aparte, al elegir un PDF.
import type { PdfAbierto } from "@/lib/pdf-navegador";
import { MARCA_NEGRITA, MARCA_SUBTITULO } from "@/lib/texto-nota";
import { LARGO_MAXIMO_TEXTO_NOTA, MAXIMO_PAGINAS_NOTA } from "@/lib/validaciones";

type AccionNota = (
  estadoAnterior: EstadoFormularioNota,
  formulario: FormData,
) => Promise<EstadoFormularioNota>;

type TipoDuenio = "ilustrador" | "banda";

type ValoresIniciales = {
  id: string;
  titulo: string;
  // AAAA-MM-DD
  fecha: string;
  autor: string | null;
  texto: string | null;
  paginasUrls: string[];
  // null si quedó sin dueño (se borró su ilustrador o su banda).
  tipoDuenio: TipoDuenio | null;
  idDuenio: string | null;
};

type Props = {
  accion: AccionNota;
  valoresIniciales?: ValoresIniciales;
  textoBoton: string;
  ilustradores: { id: string; nombre: string }[];
  bandas: { id: string; nombre: string }[];
  // AAAA-MM-DD, en Argentina: fecha que se propone en una nota nueva.
  fechaHoy: string;
};

// Una página ya guardada (en Blob) o una recién elegida, todavía sin subir.
type Pagina =
  | { clave: string; tipo: "guardada"; url: string }
  | { clave: string; tipo: "nueva"; archivo: File; vistaPrevia: string; aviso?: string };

const estiloCampo = "min-h-11 rounded border border-texto/40 bg-transparent px-3 text-base";
const estiloAyuda = "text-sm text-texto/70";
const estiloBotonChico =
  "inline-flex min-h-11 cursor-pointer items-center justify-center rounded border border-texto/40 px-4 hover:border-texto disabled:cursor-not-allowed disabled:opacity-40";
const estiloAviso = "rounded border border-amber-400/60 p-3 text-sm text-amber-200";

// Alto de la vista previa de cada página: suficiente para revisarla.
const ALTO_VISTA_PREVIA = 640;

let contadorClaves = 0;
const nuevaClave = () => `pagina-${++contadorClaves}`;

export function FormularioNota({
  accion,
  valoresIniciales,
  textoBoton,
  ilustradores,
  bandas,
  fechaHoy,
}: Props) {
  const [estado, guardar, guardando] = useActionState(accion, {});
  const [tipoDuenio, setTipoDuenio] = useState<TipoDuenio | "">(
    valoresIniciales?.tipoDuenio ?? "",
  );
  const [idDuenio, setIdDuenio] = useState(valoresIniciales?.idDuenio ?? "");
  const [texto, setTexto] = useState(valoresIniciales?.texto ?? "");
  const [paginas, setPaginas] = useState<Pagina[]>(
    () =>
      valoresIniciales?.paginasUrls.map((url) => ({
        clave: nuevaClave(),
        tipo: "guardada" as const,
        url,
      })) ?? [],
  );
  const [errorLocal, setErrorLocal] = useState<string>();
  const [avisoPaginas, setAvisoPaginas] = useState<string>();
  const [progreso, setProgreso] = useState<string>();
  const cuadroTexto = useRef<HTMLTextAreaElement>(null);
  // Si el guardado falla, al reintentar se reutilizan las páginas ya subidas.
  const urlsYaSubidas = useRef(new Map<File, string>());
  // Las que el servidor rechazó ya se borraron de Blob: hay que olvidarlas
  // para que el próximo intento las suba de nuevo.
  useEffect(() => {
    const rechazadas = estado.paginasRechazadas;
    if (!rechazadas) return;
    for (const [archivo, url] of urlsYaSubidas.current) {
      if (rechazadas.includes(url)) urlsYaSubidas.current.delete(archivo);
    }
  }, [estado]);

  const ocupado = guardando || progreso !== undefined;
  const lugaresLibres = MAXIMO_PAGINAS_NOTA - paginas.length;
  const opcionesDuenio = [...(tipoDuenio === "banda" ? bandas : tipoDuenio ? ilustradores : [])].sort(
    (a, b) => compararNombres(a.nombre, b.nombre),
  );

  // --- Texto: botones que agregan las marcas, sin escribir código ---

  function cambiarTexto(nuevoTexto: string, inicioSeleccion: number, finSeleccion: number) {
    setTexto(nuevoTexto);
    requestAnimationFrame(() => {
      cuadroTexto.current?.focus();
      cuadroTexto.current?.setSelectionRange(inicioSeleccion, finSeleccion);
    });
  }

  // Pone o saca "## " al principio de las líneas elegidas.
  function alternarSubtitulo() {
    const cuadro = cuadroTexto.current;
    if (!cuadro) return;
    const { selectionStart, selectionEnd } = cuadro;
    const inicio = texto.lastIndexOf("\n", selectionStart - 1) + 1;
    const finLinea = texto.indexOf("\n", selectionEnd);
    const fin = finLinea === -1 ? texto.length : finLinea;
    const lineas = texto.slice(inicio, fin).split("\n");
    const todasSonSubtitulo = lineas.every((linea) => linea.startsWith(MARCA_SUBTITULO));
    const nuevas = lineas.map((linea) =>
      todasSonSubtitulo
        ? linea.slice(MARCA_SUBTITULO.length)
        : linea.trim() === ""
          ? linea
          : `${MARCA_SUBTITULO}${linea}`,
    );
    const reemplazo = nuevas.join("\n");
    cambiarTexto(texto.slice(0, inicio) + reemplazo + texto.slice(fin), inicio, inicio + reemplazo.length);
  }

  // Envuelve lo elegido entre ** **. Sin nada elegido, deja un ejemplo marcado.
  function ponerNegrita() {
    const cuadro = cuadroTexto.current;
    if (!cuadro) return;
    const { selectionStart, selectionEnd } = cuadro;
    const elegido = texto.slice(selectionStart, selectionEnd);
    if (elegido.trim() === "") {
      const ejemplo = "texto en negrita";
      const insertado = `${MARCA_NEGRITA}${ejemplo}${MARCA_NEGRITA}`;
      const inicioEjemplo = selectionStart + MARCA_NEGRITA.length;
      cambiarTexto(
        texto.slice(0, selectionStart) + insertado + texto.slice(selectionEnd),
        inicioEjemplo,
        inicioEjemplo + ejemplo.length,
      );
      return;
    }
    // Cada línea por separado (la negrita no cruza saltos de línea), y los
    // espacios de los bordes quedan afuera de las marcas.
    const envuelto = elegido
      .split("\n")
      .map((linea) => {
        const [, antes, medio, despues] = /^(\s*)(.*?)(\s*)$/.exec(linea) ?? ["", "", linea, ""];
        return medio ? `${antes}${MARCA_NEGRITA}${medio}${MARCA_NEGRITA}${despues}` : linea;
      })
      .join("\n");
    cambiarTexto(
      texto.slice(0, selectionStart) + envuelto + texto.slice(selectionEnd),
      selectionStart,
      selectionStart + envuelto.length,
    );
  }

  // --- Páginas ---

  async function elegirImagenes(evento: ChangeEvent<HTMLInputElement>) {
    const entrada = evento.currentTarget;
    const archivos = Array.from(entrada.files ?? []);
    // Se vacía para poder volver a elegir los mismos archivos.
    entrada.value = "";
    if (archivos.length === 0) return;
    setErrorLocal(undefined);
    setAvisoPaginas(undefined);

    const validos = archivos.filter((archivo) => TIPOS_MIME_POR_TIPO.nota.includes(archivo.type));
    const avisos: string[] = [];
    if (validos.length < archivos.length) {
      avisos.push("Algunos archivos no se agregaron: las imágenes tienen que ser JPG, PNG o WebP.");
    }
    const aAgregar = validos.slice(0, lugaresLibres);
    if (aAgregar.length < validos.length) {
      avisos.push(
        `Entran hasta ${MAXIMO_PAGINAS_NOTA} páginas: se agregaron ${aAgregar.length} de ${validos.length}.`,
      );
    }

    setProgreso("Preparando las imágenes…");
    try {
      for (const archivo of aAgregar) {
        try {
          const vistaPrevia = await miniaturaDeImagen(archivo, ALTO_VISTA_PREVIA);
          setPaginas((anteriores) => [
            ...anteriores,
            { clave: nuevaClave(), tipo: "nueva", archivo, vistaPrevia },
          ]);
        } catch {
          avisos.push(`No se pudo leer «${archivo.name}». Probá con otra imagen.`);
        }
      }
    } finally {
      setProgreso(undefined);
    }
    if (avisos.length > 0) setAvisoPaginas(avisos.join(" "));
  }

  async function elegirPdf(evento: ChangeEvent<HTMLInputElement>) {
    const entrada = evento.currentTarget;
    const archivo = entrada.files?.[0];
    entrada.value = "";
    if (!archivo) return;
    setErrorLocal(undefined);
    setAvisoPaginas(undefined);

    if (archivo.type !== "application/pdf" && !archivo.name.toLowerCase().endsWith(".pdf")) {
      setErrorLocal("Ese archivo no es un PDF.");
      return;
    }

    setProgreso("Abriendo el PDF…");
    let modulo: typeof import("@/lib/pdf-navegador") | undefined;
    let pdf: PdfAbierto;
    try {
      // pdf.js se descarga recién ahora, al elegir un PDF.
      modulo = await import("@/lib/pdf-navegador");
      pdf = await modulo.abrirPdf(archivo);
    } catch (error) {
      console.error(error);
      setProgreso(undefined);
      setErrorLocal(
        modulo && error instanceof modulo.ErrorPdf
          ? error.message
          : "No se pudo abrir el PDF. Revisá la conexión y probá de nuevo.",
      );
      return;
    }

    const avisos: string[] = [];
    try {
      if (pdf.cantidadPaginas > lugaresLibres) {
        setErrorLocal(
          `El PDF tiene ${pdf.cantidadPaginas} páginas y ${
            lugaresLibres === 1 ? "queda lugar para 1" : `quedan lugares para ${lugaresLibres}`
          } (el máximo es ${MAXIMO_PAGINAS_NOTA}). Usá un PDF con menos páginas o quitá alguna.`,
        );
        return;
      }

      const fallidas: number[] = [];
      const enBlanco: number[] = [];
      // Una por vez, en orden, para no llenar la memoria del celular.
      for (let numero = 1; numero <= pdf.cantidadPaginas; numero++) {
        setProgreso(`Convirtiendo la página ${numero} de ${pdf.cantidadPaginas}…`);
        try {
          const pagina = await pdf.convertirPagina(numero);
          const vistaPrevia = await miniaturaDeImagen(pagina.archivo, ALTO_VISTA_PREVIA);
          if (pagina.enBlanco) enBlanco.push(numero);
          setPaginas((anteriores) => [
            ...anteriores,
            {
              clave: nuevaClave(),
              tipo: "nueva",
              archivo: pagina.archivo,
              vistaPrevia,
              aviso: pagina.enBlanco
                ? `La página ${numero} del PDF salió en blanco. Si en el original tiene algo, quitala y subila como captura de pantalla.`
                : undefined,
            },
          ]);
        } catch (error) {
          console.error(`No se pudo convertir la página ${numero}:`, error);
          fallidas.push(numero);
        }
      }

      if (fallidas.length > 0) {
        avisos.push(
          `No se ${fallidas.length === 1 ? "pudo convertir la página" : "pudieron convertir las páginas"} ${fallidas.join(", ")} del PDF. ` +
            "Abrí el PDF, sacale una captura de pantalla a esa página y agregala con «Agregar imágenes»; después movela a su lugar.",
        );
      }
      if (enBlanco.length > 0) {
        avisos.push(
          `${enBlanco.length === 1 ? "La página" : "Las páginas"} ${enBlanco.join(", ")} salieron en blanco: están marcadas abajo.`,
        );
      }
      avisos.push("Revisá las páginas convertidas antes de guardar.");
    } finally {
      await pdf.cerrar();
      setProgreso(undefined);
    }
    setAvisoPaginas(avisos.join(" "));
  }

  function moverPagina(indice: number, desplazamiento: -1 | 1) {
    setPaginas((anteriores) => {
      const destino = indice + desplazamiento;
      if (destino < 0 || destino >= anteriores.length) return anteriores;
      const copia = [...anteriores];
      [copia[indice], copia[destino]] = [copia[destino], copia[indice]];
      return copia;
    });
  }

  function quitarPagina(clave: string) {
    setPaginas((anteriores) => anteriores.filter((pagina) => pagina.clave !== clave));
  }

  // --- Guardar ---

  async function subirPagina(archivo: File, numero: number, total: number) {
    const urlGuardada = urlsYaSubidas.current.get(archivo);
    if (urlGuardada) return urlGuardada;

    setProgreso(`Preparando la página ${numero} de ${total}…`);
    const url = await prepararYSubirImagen(archivo, "nota", (porcentaje) =>
      setProgreso(`Subiendo la página ${numero} de ${total}: ${porcentaje} %`),
    );
    urlsYaSubidas.current.set(archivo, url);
    return url;
  }

  async function alEnviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    setErrorLocal(undefined);
    const formulario = new FormData(evento.currentTarget);

    if (!tipoDuenio || !idDuenio) {
      setErrorLocal("Elegí a qué ilustrador o banda pertenece la nota.");
      return;
    }
    if (texto.trim() === "" && paginas.length === 0) {
      setErrorLocal("La nota está vacía: escribí un texto, agregá páginas o las dos cosas.");
      return;
    }

    // Las páginas no viajan a nuestro servidor: van directo a Blob, en orden.
    const urls: string[] = [];
    try {
      for (const [indice, pagina] of paginas.entries()) {
        urls.push(
          pagina.tipo === "guardada"
            ? pagina.url
            : await subirPagina(pagina.archivo, indice + 1, paginas.length),
        );
      }
    } catch (error) {
      console.error(error);
      setErrorLocal(
        error instanceof ErrorImagen
          ? `Página ${urls.length + 1}: ${error.message}`
          : "No se pudo subir una página. Probá de nuevo.",
      );
      return;
    } finally {
      setProgreso(undefined);
    }

    formulario.delete("paginasUrls");
    for (const url of urls) formulario.append("paginasUrls", url);
    startTransition(() => guardar(formulario));
  }

  const mensajeError = errorLocal ?? estado.error;
  const quedoSinDuenio = Boolean(valoresIniciales) && !valoresIniciales?.tipoDuenio;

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

      <div className="grid gap-4 sm:grid-cols-[12rem_1fr]">
        <label className="flex flex-col gap-1">
          Fecha
          <input
            name="fecha"
            type="date"
            defaultValue={valoresIniciales?.fecha ?? fechaHoy}
            required
            className={estiloCampo}
          />
        </label>
        <label className="flex flex-col gap-1">
          Autor (opcional)
          <input
            name="autor"
            defaultValue={valoresIniciales?.autor ?? ""}
            maxLength={120}
            className={estiloCampo}
          />
        </label>
      </div>

      <fieldset className="flex flex-col gap-3 rounded border border-texto/20 p-4">
        <legend className="px-1">¿De quién es la nota?</legend>
        {quedoSinDuenio && (
          <p className={estiloAviso}>
            Esta nota quedó sin dueño porque se borró su ilustrador o su banda. Elegí a quién
            pertenece ahora.
          </p>
        )}
        <div className="flex flex-wrap gap-x-6 gap-y-2">
          {(
            [
              { valor: "ilustrador", texto: "De un ilustrador" },
              { valor: "banda", texto: "De una banda" },
            ] as const
          ).map((opcion) => (
            <label key={opcion.valor} className="flex min-h-11 cursor-pointer items-center gap-2">
              <input
                type="radio"
                name="tipoDuenio"
                value={opcion.valor}
                checked={tipoDuenio === opcion.valor}
                onChange={() => {
                  setTipoDuenio(opcion.valor);
                  setIdDuenio("");
                }}
                className="h-5 w-5"
              />
              {opcion.texto}
            </label>
          ))}
        </div>
        {tipoDuenio && (
          <label className="flex flex-col gap-1">
            {tipoDuenio === "banda" ? "Banda" : "Ilustrador"}
            {opcionesDuenio.length === 0 ? (
              <span className={estiloAyuda}>
                Todavía no hay {tipoDuenio === "banda" ? "bandas" : "ilustradores"} cargados.
                Agregalo primero en su sección.
              </span>
            ) : (
              <select
                name="idDuenio"
                value={idDuenio}
                onChange={(evento) => setIdDuenio(evento.target.value)}
                required
                className={`${estiloCampo} bg-fondo`}
              >
                <option value="">Elegí uno…</option>
                {opcionesDuenio.map((opcion) => (
                  <option key={opcion.id} value={opcion.id}>
                    {opcion.nombre}
                  </option>
                ))}
              </select>
            )}
          </label>
        )}
      </fieldset>

      <fieldset className="flex flex-col gap-3 rounded border border-texto/20 p-4">
        <legend className="px-1">Texto (opcional si hay páginas)</legend>
        <p className={estiloAyuda}>
          Dejá una línea vacía entre párrafos. Para un subtítulo o una negrita, elegí el texto y
          tocá el botón.
        </p>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={alternarSubtitulo}
            disabled={ocupado}
            className={estiloBotonChico}
          >
            Subtítulo
          </button>
          <button type="button" onClick={ponerNegrita} disabled={ocupado} className={estiloBotonChico}>
            <strong>Negrita</strong>
          </button>
        </div>
        <textarea
          ref={cuadroTexto}
          name="texto"
          value={texto}
          onChange={(evento) => setTexto(evento.target.value)}
          maxLength={LARGO_MAXIMO_TEXTO_NOTA}
          rows={12}
          aria-label="Texto de la nota"
          className="rounded border border-texto/40 bg-transparent px-3 py-2 text-base"
        />
        {texto.trim() !== "" && (
          <div className="flex flex-col gap-2">
            <p className={estiloAyuda}>Así se va a ver:</p>
            <div className="rounded border border-texto/20 p-4">
              <TextoNota texto={texto} />
            </div>
          </div>
        )}
      </fieldset>

      <fieldset className="flex flex-col gap-3 rounded border border-texto/20 p-4">
        <legend className="px-1">Páginas en imágenes (opcional si hay texto)</legend>
        <p className={estiloAyuda}>
          Hasta {MAXIMO_PAGINAS_NOTA} páginas. Podés elegir varias imágenes juntas (JPG, PNG o
          WebP) o un PDF: cada página del PDF se convierte en una imagen. Después ordenalas con
          las flechas.
        </p>

        <div className="flex flex-wrap gap-2">
          <label
            className={`${estiloBotonChico} focus-within:outline-2 focus-within:outline-texto ${
              ocupado || lugaresLibres === 0 ? "pointer-events-none opacity-40" : ""
            }`}
          >
            Agregar imágenes
            <input
              type="file"
              multiple
              accept={TIPOS_MIME_POR_TIPO.nota.join(",")}
              onChange={elegirImagenes}
              disabled={ocupado || lugaresLibres === 0}
              className="sr-only"
            />
          </label>
          <label
            className={`${estiloBotonChico} focus-within:outline-2 focus-within:outline-texto ${
              ocupado || lugaresLibres === 0 ? "pointer-events-none opacity-40" : ""
            }`}
          >
            Agregar PDF
            <input
              type="file"
              accept="application/pdf,.pdf"
              onChange={elegirPdf}
              disabled={ocupado || lugaresLibres === 0}
              className="sr-only"
            />
          </label>
        </div>

        <p className={estiloAyuda} aria-live="polite">
          {paginas.length} de {MAXIMO_PAGINAS_NOTA} páginas
        </p>
        {avisoPaginas && (
          <p className={estiloAviso} role="status">
            {avisoPaginas}
          </p>
        )}

        {paginas.length > 0 && (
          <ol className="grid gap-4 sm:grid-cols-2">
            {paginas.map((pagina, indice) => (
              <li
                key={pagina.clave}
                className="flex flex-col gap-2 rounded border border-texto/20 p-3"
              >
                <p className="font-medium">Página {indice + 1}</p>
                {pagina.tipo === "nueva" ? (
                  // Vista previa local (data:), todavía sin subir: next/image no la acepta.
                  <img
                    src={pagina.vistaPrevia}
                    alt={`Página ${indice + 1}, nueva`}
                    className="max-h-[28rem] w-full rounded bg-white object-contain"
                  />
                ) : (
                  <Image
                    src={pagina.url}
                    alt={`Página ${indice + 1}`}
                    width={400}
                    height={560}
                    className="max-h-[28rem] w-full rounded bg-white object-contain"
                  />
                )}
                {pagina.tipo === "nueva" && (
                  <p className={estiloAyuda}>Nueva: se sube al guardar.</p>
                )}
                {pagina.tipo === "nueva" && pagina.aviso && (
                  <p className={estiloAviso}>{pagina.aviso}</p>
                )}
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => moverPagina(indice, -1)}
                    disabled={ocupado || indice === 0}
                    aria-label={`Subir la página ${indice + 1}`}
                    className={estiloBotonChico}
                  >
                    ↑ Subir
                  </button>
                  <button
                    type="button"
                    onClick={() => moverPagina(indice, 1)}
                    disabled={ocupado || indice === paginas.length - 1}
                    aria-label={`Bajar la página ${indice + 1}`}
                    className={estiloBotonChico}
                  >
                    ↓ Bajar
                  </button>
                  <button
                    type="button"
                    onClick={() => quitarPagina(pagina.clave)}
                    disabled={ocupado}
                    aria-label={`Quitar la página ${indice + 1}`}
                    className={`${estiloBotonChico} text-peligro`}
                  >
                    Quitar
                  </button>
                </div>
              </li>
            ))}
          </ol>
        )}
      </fieldset>

      <p aria-live="polite">{progreso}</p>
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
