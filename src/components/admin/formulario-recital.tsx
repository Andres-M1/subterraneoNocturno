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
import { Boton } from "./boton";
import { estiloAyuda, estiloCampo, estiloEtiqueta } from "./estilos-panel";
import { MensajeError, MensajeProgreso } from "./piezas-panel";
import { SelectorArchivo } from "./selector-archivo";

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
  aliasTransferencia: string | null;
  titularTransferencia: string | null;
  contactoComprobante: string | null;
};

type Props = {
  accion: AccionRecital;
  valoresIniciales?: ValoresIniciales;
  textoBoton: string;
};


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

      <label className={estiloEtiqueta}>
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
        <label className={estiloEtiqueta}>
          <span>Hora <span className={estiloAyuda}>(opcional)</span></span>
          <input
            name="hora"
            type="time"
            defaultValue={valoresIniciales?.hora ?? ""}
            className={estiloCampo}
          />
        </label>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <label className={estiloEtiqueta}>
          Lugar
          <input
            name="lugar"
            defaultValue={valoresIniciales?.lugar}
            maxLength={200}
            required
            className={estiloCampo}
          />
        </label>
        <label className={estiloEtiqueta}>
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

      <SelectorArchivo
        tipo="imagen"
        titulo="Flyer"
        name="archivoFlyer"
        tiposAceptados={TIPOS_MIME_POR_TIPO.flyer}
        required={!esEdicion}
        disabled={ocupado}
        imagenActualUrl={valoresIniciales?.flyerUrl}
      />

      <label className={estiloEtiqueta}>
        <span>Link para comprar entradas <span className={estiloAyuda}>(opcional)</span></span>
        <span id="ayuda-link-entradas" className={estiloAyuda}>
          Solo si se compra en una página web. Si se paga por transferencia, dejalo vacío y
          completá el alias.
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

      <label className={estiloEtiqueta}>
        <span>Alias para transferir <span className={estiloAyuda}>(opcional)</span></span>
        <span id="ayuda-alias" className={estiloAyuda}>
          Si la entrada se paga por transferencia, escribí el alias. Por ejemplo: banda.rock.2026.
          También sirve el CBU o CVU.
        </span>
        <input
          name="aliasTransferencia"
          defaultValue={valoresIniciales?.aliasTransferencia ?? ""}
          maxLength={100}
          autoComplete="off"
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          aria-describedby="ayuda-alias"
          className={estiloCampo}
        />
      </label>

      <label className={estiloEtiqueta}>
        <span>A nombre de quién <span className={estiloAyuda}>(opcional)</span></span>
        <span id="ayuda-titular" className={estiloAyuda}>
          El nombre que aparece al transferir, así la gente sabe que está bien.
        </span>
        <input
          name="titularTransferencia"
          defaultValue={valoresIniciales?.titularTransferencia ?? ""}
          maxLength={100}
          autoComplete="off"
          aria-describedby="ayuda-titular"
          className={estiloCampo}
        />
      </label>

      <label className={estiloEtiqueta}>
        <span>A quién mandar el comprobante <span className={estiloAyuda}>(opcional)</span></span>
        <span id="ayuda-comprobante" className={estiloAyuda}>
          Un celular o un usuario de Instagram. Si querés, sumá el nombre. Por ejemplo: Juan, 221
          555-1234, o @usuario
        </span>
        {/* El límite real (100) lo pone el servidor después de limpiar el texto:
            acá hay margen para no cortar un texto pegado con invisibles. */}
        <input
          name="contactoComprobante"
          defaultValue={valoresIniciales?.contactoComprobante ?? ""}
          maxLength={300}
          autoComplete="off"
          aria-describedby="ayuda-comprobante"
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
