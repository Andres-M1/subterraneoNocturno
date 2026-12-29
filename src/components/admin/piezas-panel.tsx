import type { ReactNode } from "react";
import { BotonLink } from "./boton";
import { estiloTarjeta } from "./estilos-panel";

// Piezas que se repiten en todas las pantallas del panel.

// Título de la pantalla, con "Volver" arriba (en crear y editar) y el botón
// principal al lado (en las listas).
export function EncabezadoPanel({
  titulo,
  volver,
  accion,
  children,
}: {
  titulo: string;
  volver?: { href: string; texto: string };
  accion?: { href: string; texto: string };
  // Una explicación corta debajo del título.
  children?: ReactNode;
}) {
  return (
    <header className="flex flex-col gap-4">
      {volver && (
        <BotonLink href={volver.href} className="self-start">
          <span aria-hidden="true">←</span> {volver.texto}
        </BotonLink>
      )}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h1 className="font-titulo text-4xl uppercase leading-none tracking-wide text-texto sm:text-5xl">
          {titulo}
        </h1>
        {accion && (
          <BotonLink href={accion.href} variante="principal">
            <span aria-hidden="true" className="text-lg leading-none">+</span> {accion.texto}
          </BotonLink>
        )}
      </div>
      {children && <div className="text-apagado">{children}</div>}
      <div aria-hidden="true" className="h-px bg-linear-to-r from-acento/60 via-linea-fuerte to-transparent" />
    </header>
  );
}

// Tarjeta casi opaca para formularios.
export function TarjetaFormulario({ children }: { children: ReactNode }) {
  return <div className={`${estiloTarjeta} p-4 sm:p-8`}>{children}</div>;
}

// Subtítulo dentro de una lista (por ejemplo, "Próximos" en Agenda).
export function SubtituloPanel({ children }: { children: ReactNode }) {
  return <h2 className="font-titulo text-2xl uppercase tracking-wide text-texto">{children}</h2>;
}

// Lista de filas con miniatura, nombre, datos y botones.
export function ListaPanel({ children }: { children: ReactNode }) {
  return <ul className="flex flex-col gap-3">{children}</ul>;
}

// Una fila: la miniatura a la izquierda; nombre y datos al lado; abajo los
// botones, con Borrar al final y separado de los demás.
export function FilaLista({
  miniatura,
  titulo,
  children,
  acciones,
  borrar,
  resaltada = false,
}: {
  miniatura: ReactNode;
  titulo: ReactNode;
  // Datos debajo del nombre (fecha, lugar, etiquetas…).
  children?: ReactNode;
  acciones: ReactNode;
  borrar: ReactNode;
  // Con borde turquesa a la izquierda (por ejemplo, un mensaje sin leer).
  resaltada?: boolean;
}) {
  return (
    <li
      className={`${estiloTarjeta} flex flex-col gap-4 p-4 sm:flex-row sm:items-center ${
        resaltada ? "border-l-4 border-acento/60 border-l-acento" : ""
      }`}
    >
      <div className="flex min-w-0 flex-1 gap-4">
        <div className="shrink-0">{miniatura}</div>
        <div className="flex min-w-0 flex-col justify-center gap-1">
          <p className="font-bold break-words text-texto">{titulo}</p>
          {children && <div className="flex flex-col gap-1 text-sm text-apagado">{children}</div>}
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-2 sm:shrink-0 sm:justify-end">
        {acciones}
        <div className="ml-auto border-l border-linea-fuerte pl-3 sm:ml-2">{borrar}</div>
      </div>
    </li>
  );
}

// Miniatura de una fila, del mismo tamaño en todas las listas.
export const estiloMiniaturaFila = "h-20 w-20 rounded-sm bg-black object-contain";

// Lista vacía: una frase simple y el botón para agregar el primero.
export function ListaVacia({ texto, href, textoBoton }: { texto: string; href: string; textoBoton: string }) {
  return (
    <div className={`${estiloTarjeta} flex flex-col items-start gap-4 p-6`}>
      <p className="text-texto">{texto}</p>
      <BotonLink href={href} variante="principal">
        <span aria-hidden="true" className="text-lg leading-none">+</span> {textoBoton}
      </BotonLink>
    </div>
  );
}

// Mensaje de error del formulario, en un recuadro rojo justo arriba de "Guardar".
// Siempre está en la página (vacío si no hay error) para que el lector de
// pantalla lo anuncie apenas aparece.
export function MensajeError({ children }: { children?: ReactNode }) {
  return (
    <div role="alert" className="empty:absolute">
      {children && (
        <p className="rounded-sm border border-peligro/70 border-l-4 bg-peligro/10 p-3 font-semibold text-peligro">
          {children}
        </p>
      )}
    </div>
  );
}

// Progreso de la subida ("Subiendo la portada: 40 %").
export function MensajeProgreso({ children }: { children?: ReactNode }) {
  return (
    <div aria-live="polite" className="empty:absolute">
      {children && <p className="text-sm font-semibold text-acento-texto">{children}</p>}
    </div>
  );
}
