"use client";

import Image from "next/image";
import { useId, useRef, useState, type ChangeEvent, type DragEvent } from "react";
import { TAMANO_MAXIMO_ORIGINAL, TAMANO_MAXIMO_PDF, textoMegabytes } from "@/lib/archivos";
import { ErrorImagen, miniaturaDeImagen } from "@/lib/imagen-navegador";
import { Boton } from "./boton";
import { estiloAyuda } from "./estilos-panel";

// Selector único de imágenes y PDF del panel: un recuadro grande que se toca,
// se elige con el teclado (Tab y Enter) o recibe el archivo arrastrado.
//
// Dos formas de usarlo:
// - Con `name`: el archivo queda dentro del formulario con ese nombre, como un
//   <input type="file"> común (Número, Recital, Banda, Ilustrador).
// - Con `alElegir`: avisa qué se eligió y el formulario lo guarda por su cuenta
//   (Noticia, Reseña y las páginas de Notas).

type Props = {
  tipo: "imagen" | "pdf";
  // Nombre del campo, por ejemplo "Portada".
  titulo: string;
  // Ayuda extra debajo del título.
  ayuda?: string;
  // Tipos que se aceptan (los de TIPOS_MIME_POR_TIPO). Para PDF no hace falta.
  tiposAceptados?: string[];
  name?: string;
  required?: boolean;
  multiple?: boolean;
  disabled?: boolean;
  // Al editar: la imagen que ya está guardada.
  imagenActualUrl?: string;
  // false si el formulario muestra lo elegido a su manera (las páginas de Notas):
  // el recuadro queda siempre listo para sumar más.
  mostrarElegido?: boolean;
  alElegir?: (archivos: File[]) => void;
};

type Elegido = { archivo: File; miniatura?: string };

const TIPOS_PDF = ["application/pdf"];

function esDelTipo(archivo: File, tipo: Props["tipo"], tiposAceptados: string[]) {
  if (tipo === "pdf") {
    return archivo.type === "application/pdf" || archivo.name.toLowerCase().endsWith(".pdf");
  }
  return tiposAceptados.includes(archivo.type);
}

export function SelectorArchivo({
  tipo,
  titulo,
  ayuda,
  tiposAceptados = TIPOS_PDF,
  name,
  required = false,
  multiple = false,
  disabled = false,
  imagenActualUrl,
  mostrarElegido = true,
  alElegir,
}: Props) {
  const idBase = useId();
  const entrada = useRef<HTMLInputElement>(null);
  const [elegido, setElegido] = useState<Elegido>();
  const [error, setError] = useState<string>();
  const [arrastrando, setArrastrando] = useState(false);

  const esPdf = tipo === "pdf";
  const tamanoMaximo = esPdf ? TAMANO_MAXIMO_PDF : TAMANO_MAXIMO_ORIGINAL;
  const textoElegir = esPdf
    ? "Elegí un PDF"
    : multiple
      ? "Elegí una o varias imágenes"
      : "Elegí una imagen";
  const textoFormatos = esPdf
    ? `Solo PDF, hasta ${textoMegabytes(tamanoMaximo)}. Cada página se convierte en una imagen.`
    : `JPG, PNG o WebP, hasta ${textoMegabytes(tamanoMaximo)}. Se achica sola antes de subirla.`;
  const textoFormatoEquivocado = esPdf
    ? "Ese archivo no es un PDF. Elegí un archivo que termine en .pdf."
    : "Ese archivo no sirve: la imagen tiene que ser JPG, PNG o WebP.";

  // Con `name`, el archivo elegido tiene que quedar dentro del <input> para
  // que viaje con el formulario (también si llegó arrastrado).
  function ponerEnElFormulario(archivo: File | undefined) {
    if (!name || !entrada.current) return;
    const transferencia = new DataTransfer();
    if (archivo) transferencia.items.add(archivo);
    entrada.current.files = transferencia.files;
  }

  async function recibir(archivos: File[]) {
    setError(undefined);
    if (archivos.length === 0) return;

    if (multiple) {
      // El formulario avisa cuáles no entraron; acá solo se frena si no sirve ninguno.
      const sirven = archivos.filter((archivo) => esDelTipo(archivo, tipo, tiposAceptados));
      if (sirven.length === 0) {
        setError(textoFormatoEquivocado);
        return;
      }
      const pesados = archivos.filter((archivo) => archivo.size > tamanoMaximo);
      if (pesados.length === archivos.length) {
        setError(`Las imágenes pesan más de ${textoMegabytes(tamanoMaximo)}. Probá con otras más livianas.`);
        return;
      }
      alElegir?.(archivos);
      return;
    }

    if (archivos.length > 1) {
      setError("Elegí un solo archivo.");
      ponerEnElFormulario(elegido?.archivo);
      return;
    }
    const [archivo] = archivos;
    if (!esDelTipo(archivo, tipo, tiposAceptados)) {
      setError(textoFormatoEquivocado);
      ponerEnElFormulario(elegido?.archivo);
      return;
    }
    if (archivo.size > tamanoMaximo) {
      setError(
        `El archivo pesa más de ${textoMegabytes(tamanoMaximo)}. Probá con uno más liviano.`,
      );
      ponerEnElFormulario(elegido?.archivo);
      return;
    }

    let miniatura: string | undefined;
    if (!esPdf && mostrarElegido) {
      try {
        miniatura = await miniaturaDeImagen(archivo, 320);
      } catch (problema) {
        setError(
          problema instanceof ErrorImagen ? problema.message : "No se pudo leer la imagen. Probá con otra.",
        );
        ponerEnElFormulario(elegido?.archivo);
        return;
      }
    }
    if (mostrarElegido) setElegido({ archivo, miniatura });
    ponerEnElFormulario(archivo);
    alElegir?.([archivo]);
  }

  function alCambiar(evento: ChangeEvent<HTMLInputElement>) {
    const archivos = Array.from(evento.currentTarget.files ?? []);
    if (!name) {
      // Se vacía para poder volver a elegir el mismo archivo.
      evento.currentTarget.value = "";
    } else if (archivos.length === 0) {
      // Algunos navegadores vacían el campo si se cancela la ventana: se
      // recupera lo que ya estaba elegido.
      ponerEnElFormulario(elegido?.archivo);
      return;
    }
    void recibir(archivos);
  }

  function dejarLaActual() {
    setElegido(undefined);
    setError(undefined);
    ponerEnElFormulario(undefined);
    alElegir?.([]);
  }

  // --- Arrastrar y soltar ---

  function alArrastrarEncima(evento: DragEvent<HTMLLabelElement>) {
    evento.preventDefault();
    evento.dataTransfer.dropEffect = disabled ? "none" : "copy";
    if (!disabled) setArrastrando(true);
  }

  function alSalir(evento: DragEvent<HTMLLabelElement>) {
    // Pasar por encima de algo de adentro (la miniatura, el texto) no cuenta como salir.
    if (!evento.currentTarget.contains(evento.relatedTarget as Node | null)) setArrastrando(false);
  }

  function alSoltar(evento: DragEvent<HTMLLabelElement>) {
    // Sin esto, el navegador abriría el archivo y se perdería lo escrito.
    evento.preventDefault();
    setArrastrando(false);
    if (disabled) return;
    void recibir(Array.from(evento.dataTransfer.files));
  }

  const idTitulo = `${idBase}-titulo`;
  const idDetalle = `${idBase}-detalle`;
  const idError = `${idBase}-error`;
  const hayImagen = Boolean(elegido) || Boolean(imagenActualUrl);

  return (
    <div role="group" aria-labelledby={idTitulo} className="flex flex-col gap-1.5">
      <p id={idTitulo} className="font-semibold">
        {titulo}
      </p>
      {ayuda && <p className={estiloAyuda}>{ayuda}</p>}

      <label
        onDragOver={alArrastrarEncima}
        onDragEnter={alArrastrarEncima}
        onDragLeave={alSalir}
        onDrop={alSoltar}
        className={`group relative flex rounded-sm border-2 border-dashed transition-colors focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-acento-texto has-[:user-invalid]:border-peligro ${
          disabled
            ? "cursor-not-allowed border-linea-fuerte opacity-50"
            : arrastrando
              ? "cursor-copy border-acento bg-acento/10"
              : "cursor-pointer border-acento/45 bg-superficie-alta/60 hover:border-acento hover:bg-acento/5"
        } ${hayImagen && mostrarElegido ? "flex-row items-center gap-4 p-3" : "flex-col items-center gap-2 px-4 py-8 text-center"}`}
      >
        <input
          ref={entrada}
          type="file"
          name={name}
          accept={esPdf ? "application/pdf,.pdf" : tiposAceptados.join(",")}
          multiple={multiple}
          required={required}
          disabled={disabled}
          onChange={alCambiar}
          aria-label={`${titulo}: ${hayImagen && mostrarElegido ? "cambiar" : textoElegir.toLowerCase()}`}
          aria-describedby={`${idDetalle} ${idError}`}
          className="sr-only"
        />

        {hayImagen && mostrarElegido ? (
          <>
            {elegido?.miniatura ? (
              // Vista previa local (data:), todavía sin subir: next/image no la acepta.
              <img
                src={elegido.miniatura}
                alt=""
                className="h-24 w-24 shrink-0 rounded-sm bg-black object-contain"
              />
            ) : elegido ? (
              <span
                aria-hidden="true"
                className="flex h-24 w-24 shrink-0 items-center justify-center rounded-sm bg-black text-sm font-bold text-acento-texto"
              >
                PDF
              </span>
            ) : (
              imagenActualUrl && (
                <Image
                  src={imagenActualUrl}
                  alt=""
                  width={96}
                  height={96}
                  className="h-24 w-24 shrink-0 rounded-sm bg-black object-contain"
                />
              )
            )}
            <span className="flex min-w-0 flex-1 flex-col gap-1 text-left">
              <span className="truncate font-semibold">
                {elegido ? elegido.archivo.name : "Imagen actual"}
              </span>
              <span id={idDetalle} className={estiloAyuda}>
                {elegido ? "Nueva: se sube al guardar." : "Queda esta si no elegís otra."}
              </span>
              {/* Se ve como botón, pero es parte del recuadro: tocarlo abre la ventana para elegir. */}
              <span
                aria-hidden="true"
                className="mt-1 inline-flex min-h-10 items-center self-start rounded-sm border border-acento/70 px-4 text-sm font-bold text-texto transition group-hover:border-acento group-hover:bg-acento/10 group-hover:text-acento-texto"
              >
                Cambiar
              </span>
            </span>
          </>
        ) : (
          <>
            <IconoSubir esPdf={esPdf} />
            <span className="font-bold text-texto">{textoElegir}</span>
            <span className="text-sm text-apagado">o arrastr{multiple ? "alas" : esPdf ? "alo" : "ala"} hasta acá</span>
            <span id={idDetalle} className={`${estiloAyuda} max-w-sm`}>
              {textoFormatos}
            </span>
          </>
        )}
      </label>

      {elegido && imagenActualUrl && (
        <Boton onClick={dejarLaActual} disabled={disabled} className="self-start">
          Dejar la imagen actual
        </Boton>
      )}

      <div id={idError} role="alert" className="empty:absolute">
        {error && <p className="text-sm font-semibold text-peligro">{error}</p>}
      </div>
    </div>
  );
}

function IconoSubir({ esPdf }: { esPdf: boolean }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className="h-10 w-10 text-acento"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {esPdf ? (
        <>
          <path d="M6 3h9l4 4v14H6Z" />
          <path d="M15 3v4h4M12 17v-6M9.5 13.5 12 11l2.5 2.5" />
        </>
      ) : (
        <>
          <rect x="3" y="4" width="18" height="16" rx="1.5" />
          <circle cx="8.5" cy="9" r="1.5" />
          <path d="m21 16-5-5-9 9" />
        </>
      )}
    </svg>
  );
}
