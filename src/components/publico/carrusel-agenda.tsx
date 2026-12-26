"use client";

import Image from "next/image";
import Link from "next/link";
import {
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type FocusEvent,
  type KeyboardEvent,
  type MouseEvent,
  type PointerEvent as EventoPuntero,
} from "react";

export type RecitalCarrusel = {
  id: string;
  titulo: string;
  flyerUrl: string;
  fechaIso: string; // AAAA-MM-DD
  fechaTexto: string; // "sáb 31 de mayo 2026"
  hora: string | null;
  lugar: string;
  ciudad: string;
};

// Cuánto hay que deslizar el dedo de costado para pasar de recital.
const DISTANCIA_DESLIZAR_PX = 40;
// Si el dedo se movió más que esto, no fue un toque: no se abre el link.
const DISTANCIA_TOQUE_PX = 10;
// Cada cuánto pasa solo al siguiente recital.
const INTERVALO_AVANCE_MS = 4000;

// "Reducir movimiento" del sistema. En el servidor se asume que no: al
// cargar en el navegador se lee el valor real antes de que arranque el avance.
const CONSULTA_REDUCIR_MOVIMIENTO = "(prefers-reduced-motion: reduce)";
function suscribirReducirMovimiento(avisar: () => void) {
  const consulta = window.matchMedia(CONSULTA_REDUCIR_MOVIMIENTO);
  consulta.addEventListener("change", avisar);
  return () => consulta.removeEventListener("change", avisar);
}
const leerReducirMovimiento = () => window.matchMedia(CONSULTA_REDUCIR_MOVIMIENTO).matches;

// Si la pestaña está a la vista (no minimizada ni en otra pestaña).
function suscribirVisibilidadPestana(avisar: () => void) {
  document.addEventListener("visibilitychange", avisar);
  return () => document.removeEventListener("visibilitychange", avisar);
}
const leerPestanaVisible = () => document.visibilityState === "visible";

// Carrusel de la Agenda del inicio: un flyer grande por vez, con sus datos
// debajo. Flechas, deslizar el dedo y flechas del teclado; del último vuelve
// al primero.
//
// Avance automático cada 4 segundos. Se pausa mientras el mouse está encima,
// el foco está adentro, el dedo está apoyado, o la pestaña o el carrusel no
// se ven. Si la persona lo maneja (flechas, teclado o dedo), deja de avanzar
// solo; el botón de reproducir lo vuelve a encender. Con "reducir movimiento"
// o un solo recital no avanza solo. El lector de pantalla anuncia solo los
// cambios que hace la persona.
//
// Sin saltos de altura: todos los recitales van apilados en la misma celda
// (grid con subgrid), así el flyer y los datos miden lo mismo en todos y solo
// cambia cuál se ve. Los que no se ven quedan ocultos (invisible + inert):
// no se enfocan ni los lee el lector de pantalla, y su flyer se descarga
// recién cuando hace falta (al mostrarse, o justo antes si avanza solo).
export function CarruselAgenda({ recitales }: { recitales: RecitalCarrusel[] }) {
  const [indiceActual, setIndiceActual] = useState(0);
  const [indicesVistos, setIndicesVistos] = useState(() => new Set([0]));
  // null: la persona no eligió; el avance depende de "reducir movimiento".
  const [eleccionAvance, setEleccionAvance] = useState<boolean | null>(null);
  // Texto que lee el lector de pantalla: solo cambia con acciones de la persona.
  const [anuncio, setAnuncio] = useState("");
  // Pausas momentáneas: vuelve a avanzar cuando terminan.
  const [mouseEncima, setMouseEncima] = useState(false);
  const [focoAdentro, setFocoAdentro] = useState(false);
  const [dedoApoyado, setDedoApoyado] = useState(false);
  const [enPantalla, setEnPantalla] = useState(false);
  const reducirMovimiento = useSyncExternalStore(
    suscribirReducirMovimiento,
    leerReducirMovimiento,
    () => false,
  );
  const pestanaVisible = useSyncExternalStore(
    suscribirVisibilidadPestana,
    leerPestanaVisible,
    () => true,
  );

  const raiz = useRef<HTMLDivElement>(null);
  const inicioDelGesto = useRef<{ x: number; y: number } | null>(null);
  // El gesto que termina fue un deslizamiento: hay que frenar el clic que le sigue.
  const ignorarProximoClic = useRef(false);

  const cantidad = recitales.length;
  const hayVarios = cantidad > 1;
  const avanceEncendido = hayVarios && (eleccionAvance ?? !reducirMovimiento);
  const avanzaAhora =
    avanceEncendido && !mouseEncima && !focoAdentro && !dedoApoyado && pestanaVisible && enPantalla;

  function mostrar(indice: number) {
    const indiceNuevo = (indice + cantidad) % cantidad;
    setIndiceActual(indiceNuevo);
    marcarVisto(indiceNuevo);
    return indiceNuevo;
  }

  function marcarVisto(indice: number) {
    setIndicesVistos((vistos) => (vistos.has(indice) ? vistos : new Set(vistos).add(indice)));
  }

  // Cambio hecho por la persona: deja de avanzar solo y se anuncia.
  function irAPorUsuario(indice: number) {
    setEleccionAvance(false);
    const indiceNuevo = mostrar(indice);
    setAnuncio(`Recital ${indiceNuevo + 1} de ${cantidad}: ${recitales[indiceNuevo]?.titulo ?? ""}`);
  }

  // Solo avanza cuando el carrusel está en pantalla.
  useEffect(() => {
    const elemento = raiz.current;
    if (!elemento || !hayVarios) return;
    const observador = new IntersectionObserver(([entrada]) => setEnPantalla(!!entrada?.isIntersecting));
    observador.observe(elemento);
    return () => observador.disconnect();
  }, [hayVarios]);

  // Avance automático. Mientras está encendido, el flyer siguiente se baja
  // antes de tiempo para que no aparezca vacío.
  useEffect(() => {
    if (!avanzaAhora) return;
    marcarVisto((indiceActual + 1) % cantidad);
    const temporizador = setTimeout(() => mostrar(indiceActual + 1), INTERVALO_AVANCE_MS);
    return () => clearTimeout(temporizador);
    // mostrar y marcarVisto solo usan setters y "cantidad".
  }, [avanzaAhora, indiceActual, cantidad]);

  function alPresionarTecla(evento: KeyboardEvent<HTMLDivElement>) {
    if (!hayVarios) return;
    if (evento.key === "ArrowRight") {
      evento.preventDefault();
      irAPorUsuario(indiceActual + 1);
    } else if (evento.key === "ArrowLeft") {
      evento.preventDefault();
      irAPorUsuario(indiceActual - 1);
    }
  }

  function alSalirElFoco(evento: FocusEvent<HTMLDivElement>) {
    // Si el foco pasa a otro elemento del carrusel, sigue adentro.
    if (!evento.currentTarget.contains(evento.relatedTarget)) setFocoAdentro(false);
  }

  // Solo dedo o lápiz: con el ratón están las flechas. El desplazamiento
  // vertical lo sigue manejando el navegador (touch-action: pan-y); si el
  // gesto se vuelve un scroll, llega pointercancel y se descarta.
  function alApoyar(evento: EventoPuntero<HTMLDivElement>) {
    // Después de deslizar, a veces el navegador no manda el clic: se limpia
    // acá para no anular el próximo toque de verdad.
    ignorarProximoClic.current = false;
    if (!hayVarios || evento.pointerType === "mouse") return;
    setDedoApoyado(true);
    inicioDelGesto.current = { x: evento.clientX, y: evento.clientY };
  }

  function alLevantar(evento: EventoPuntero<HTMLDivElement>) {
    setDedoApoyado(false);
    const inicio = inicioDelGesto.current;
    inicioDelGesto.current = null;
    if (!inicio) return;
    const dx = evento.clientX - inicio.x;
    const dy = evento.clientY - inicio.y;
    if (Math.hypot(dx, dy) > DISTANCIA_TOQUE_PX) ignorarProximoClic.current = true;
    if (Math.abs(dx) >= DISTANCIA_DESLIZAR_PX && Math.abs(dx) > Math.abs(dy)) {
      irAPorUsuario(indiceActual + (dx < 0 ? 1 : -1));
    }
  }

  function alCancelar() {
    setDedoApoyado(false);
    inicioDelGesto.current = null;
  }

  // Corre antes que el clic del link: si fue un deslizamiento, no navega.
  function alHacerClic(evento: MouseEvent<HTMLDivElement>) {
    if (!ignorarProximoClic.current) return;
    ignorarProximoClic.current = false;
    evento.preventDefault();
    evento.stopPropagation();
  }

  function alternarAvance() {
    const encender = !avanceEncendido;
    setEleccionAvance(encender);
    setAnuncio(encender ? "Pase automático encendido" : "Pase automático en pausa");
  }

  return (
    <div
      ref={raiz}
      {...(hayVarios && {
        role: "region",
        "aria-roledescription": "carrusel",
        "aria-label": "Próximos recitales",
        tabIndex: 0,
        onKeyDown: alPresionarTecla,
        // Solo el foco del teclado pausa: un clic con el mouse en "reproducir"
        // también deja el foco en el botón, y no tiene que frenar el avance.
        onFocus: (evento: FocusEvent<HTMLDivElement>) =>
          setFocoAdentro(evento.target.matches(":focus-visible")),
        onBlur: alSalirElFoco,
        onPointerEnter: (evento: EventoPuntero<HTMLDivElement>) =>
          evento.pointerType === "mouse" && setMouseEncima(true),
        onPointerLeave: (evento: EventoPuntero<HTMLDivElement>) =>
          evento.pointerType === "mouse" && setMouseEncima(false),
      })}
      className="flex flex-1 flex-col gap-2 rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-acento"
    >
      {/* Fila 1: el flyer (al menos 4:5 del ancho, o lo que sobre del alto
          del bloque). Fila 2: los datos, con el alto del recital que más ocupa. */}
      <div
        onPointerDown={alApoyar}
        onPointerUp={alLevantar}
        onPointerCancel={alCancelar}
        onClickCapture={alHacerClic}
        className="grid flex-1 touch-pan-y grid-rows-[minmax(min(125cqw,30rem),1fr)_auto] select-none"
      >
        {recitales.map((recital, indice) => {
          const visible = indice === indiceActual;
          return (
            <Link
              key={recital.id}
              href="/agenda"
              draggable={false}
              inert={!visible}
              aria-hidden={!visible}
              {...(hayVarios && {
                "aria-roledescription": "recital",
                "aria-label": `${indice + 1} de ${cantidad}: ${recital.titulo}`,
              })}
              className={`group col-start-1 row-span-2 row-start-1 grid grid-rows-subgrid overflow-hidden rounded-sm border border-linea bg-fondo transition-[opacity,visibility,border-color] duration-200 hover:border-acento motion-reduce:transition-none ${
                visible ? "visible opacity-100" : "invisible opacity-0"
              }`}
            >
              <div className="relative border-b border-linea">
                {/* Flyer entero, con sus colores originales. */}
                {indicesVistos.has(indice) && (
                  <Image
                    src={recital.flyerUrl}
                    alt={`Flyer de ${recital.titulo}`}
                    fill
                    draggable={false}
                    sizes="(min-width: 1024px) 30vw, 90vw"
                    className="object-contain"
                  />
                )}
              </div>
              <DatosRecital recital={recital} />
            </Link>
          );
        })}

        {hayVarios && (
          <>
            <BotonFlecha direccion="anterior" alApretar={() => irAPorUsuario(indiceActual - 1)} />
            <BotonFlecha direccion="siguiente" alApretar={() => irAPorUsuario(indiceActual + 1)} />
          </>
        )}
      </div>

      {hayVarios && (
        <div className="flex items-center justify-center gap-1 text-xs tracking-[0.2em] text-apagado">
          <span aria-hidden="true">
            {indiceActual + 1} / {cantidad}
          </span>
          <button
            type="button"
            onClick={alternarAvance}
            aria-label={avanceEncendido ? "Pausar el pase automático" : "Reproducir el pase automático"}
            className="group/boton flex h-11 w-11 cursor-pointer items-center justify-center"
          >
            <span className="flex h-7 w-7 items-center justify-center rounded-full border border-linea-fuerte text-apagado transition-colors group-hover/boton:border-acento group-hover/boton:text-acento-texto motion-reduce:transition-none">
              <svg aria-hidden="true" viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="currentColor">
                {avanceEncendido ? (
                  <path d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z" />
                ) : (
                  <path d="M8 5.5v13l10.5-6.5z" />
                )}
              </svg>
            </span>
          </button>
          {/* Solo cambia con acciones de la persona: los pases automáticos no se anuncian. */}
          <span className="sr-only" aria-live="polite">
            {anuncio}
          </span>
        </div>
      )}
    </div>
  );
}

// Flecha sobre el costado del flyer: círculo oscuro semitransparente con
// borde fino turquesa, para que se vea sobre cualquier imagen. El área
// táctil es de 44 px aunque el círculo sea más chico. Va en la misma celda
// que el flyer, pero fuera del link: apretarla no abre la agenda.
function BotonFlecha({
  direccion,
  alApretar,
}: {
  direccion: "anterior" | "siguiente";
  alApretar: () => void;
}) {
  const esAnterior = direccion === "anterior";
  return (
    <button
      type="button"
      onClick={alApretar}
      aria-label={esAnterior ? "Recital anterior" : "Recital siguiente"}
      className={`group/flecha z-10 col-start-1 row-start-1 flex h-11 w-11 cursor-pointer items-center justify-center self-center ${
        esAnterior ? "ml-1 justify-self-start" : "mr-1 justify-self-end"
      }`}
    >
      <span className="flex h-9 w-9 items-center justify-center rounded-full border border-acento/60 bg-fondo/70 text-texto shadow-[0_0_0_1px_rgb(0_0_0/0.45),0_2px_8px_rgb(0_0_0/0.5)] transition-[background-color,border-color,color,box-shadow] duration-150 group-hover/flecha:border-acento group-hover/flecha:bg-fondo/90 group-hover/flecha:text-acento-texto group-hover/flecha:shadow-[0_0_0_1px_rgb(0_0_0/0.45),0_0_12px_rgb(31_199_182/0.45)] group-focus-visible/flecha:border-acento group-focus-visible/flecha:bg-fondo/90 group-focus-visible/flecha:text-acento-texto motion-reduce:transition-none">
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          className="h-4 w-4"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d={esAnterior ? "M15 5l-7 7 7 7" : "M9 5l7 7-7 7"} />
        </svg>
      </span>
    </button>
  );
}

function DatosRecital({ recital }: { recital: RecitalCarrusel }) {
  return (
    <div className="flex flex-col gap-1 p-3 sm:p-4">
      <p className="text-xs font-bold uppercase tracking-[0.1em] text-acento-texto">
        <time dateTime={recital.fechaIso}>{recital.fechaTexto}</time>
        {recital.hora && <span className="whitespace-nowrap text-texto"> · {recital.hora} h</span>}
      </p>
      <p className="font-titulo text-xl uppercase leading-tight tracking-wide break-words group-hover:text-acento-texto">
        {recital.titulo}
      </p>
      <p className="text-xs leading-snug break-words text-apagado">
        {recital.lugar} · {recital.ciudad}
      </p>
    </div>
  );
}
