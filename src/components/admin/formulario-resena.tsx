"use client";

import {
  startTransition,
  useActionState,
  useEffect,
  useId,
  useRef,
  useState,
  type FormEvent,
} from "react";
import type { EstadoFormularioResena } from "@/app/admin/(panel)/resenas/acciones";
import { TIPOS_MIME_POR_TIPO } from "@/lib/archivos";
import { ErrorImagen, prepararYSubirImagen } from "@/lib/imagen-navegador";
import { compararNombres, normalizarNombreBanda } from "@/lib/nombres-bandas";
import { ANIO_MINIMO_DISCO } from "@/lib/validaciones";
import { Boton } from "./boton";
import { estiloAyuda, estiloCampo, estiloEtiqueta, estiloGrupo, estiloTituloGrupo } from "./estilos-panel";
import { MensajeError, MensajeProgreso } from "./piezas-panel";
import { SelectorArchivo } from "./selector-archivo";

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

  const mensajeAnioInvalido = `El año tiene que tener 4 números, entre ${ANIO_MINIMO_DISCO} y ${anioMaximo}.`;

  // Si la banda escrita ya está cargada, se completa su país (se puede cambiar).
  function alCambiarBanda(nombre: string) {
    const normalizado = normalizarNombreBanda(nombre);
    const bandaCargada = bandasExistentes.find(
      (banda) => normalizarNombreBanda(banda.nombre) === normalizado,
    );
    if (normalizado && bandaCargada) setPais(bandaCargada.pais);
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

      <label className={estiloEtiqueta}>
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

      <label className={estiloEtiqueta}>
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
        <label className={estiloEtiqueta}>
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
        <label className={estiloEtiqueta}>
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

      <SelectorArchivo
        tipo="imagen"
        titulo="Imagen"
        ayuda="La portada del disco con la reseña."
        tiposAceptados={TIPOS_MIME_POR_TIPO.resena}
        disabled={ocupado}
        imagenActualUrl={valoresIniciales?.imagenUrl}
        alElegir={(archivos) => setImagenNueva(archivos[0] ? { archivo: archivos[0] } : undefined)}
      />

      <MensajeProgreso>{progresoSubida}</MensajeProgreso>
      <MensajeError>{mensajeError}</MensajeError>

      <Boton type="submit" variante="principal" disabled={ocupado} className="self-start sm:min-w-56">
        {ocupado ? "Guardando…" : textoBoton}
      </Boton>
    </form>
  );
}
