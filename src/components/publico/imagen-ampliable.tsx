"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type PointerEvent as EventoPuntero } from "react";

type Props = {
  url: string;
  descripcion: string;
  // "flyer": miniatura en una caja 4:5 (Agenda).
  // "completa": a todo el ancho, con su proporción real (Reseñas).
  forma: "flyer" | "completa";
  // Tamaño de la miniatura en la página (atributo sizes de next/image).
  sizes: string;
  precargar?: boolean;
};

type Punto = { x: number; y: number };
type Tamano = { ancho: number; alto: number };
// Escala y posición de la imagen dentro de la pantalla.
type Vista = { escala: number; x: number; y: number };

const ESCALA_MAXIMA = 5;
// Al hacer doble toque o clic: suficiente para leer la letra chica.
const ESCALA_LECTURA = 2.5;
const PASO_BOTONES = 1.5;
const TIEMPO_DOBLE_TOQUE_MS = 300;
const DISTANCIA_DOBLE_TOQUE_PX = 40;
// Si el dedo o el ratón se mueve más que esto, es arrastrar y no tocar.
const DISTANCIA_TOQUE_PX = 8;
// Proporción alto/ancho mientras no se conoce la real.
const PROPORCION_INICIAL = 5 / 4;
// Con zoom se usa la imagen grande (las de Blob miden hasta 2800 px).
const SIZES_ALTA_CALIDAD = "2800px";

function limitar(valor: number, minimo: number, maximo: number) {
  return Math.min(maximo, Math.max(minimo, valor));
}

function distancia(a: Punto, b: Punto) {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

function puntoMedio(a: Punto, b: Punto): Punto {
  return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
}

// Mantiene la imagen dentro de la pantalla: si es más chica que la pantalla
// se centra; si es más grande, no deja ver vacío a los costados.
function ajustarVista(vista: Vista, base: Tamano, area: Tamano): Vista {
  const escala = limitar(vista.escala, 1, ESCALA_MAXIMA);
  const ajustarEje = (posicion: number, contenido: number, visible: number) =>
    contenido <= visible
      ? (visible - contenido) / 2
      : limitar(posicion, visible - contenido, 0);
  return {
    escala,
    x: ajustarEje(vista.x, base.ancho * escala, area.ancho),
    y: ajustarEje(vista.y, base.alto * escala, area.alto),
  };
}

// Cambia la escala dejando quieto el punto de la imagen que está bajo `punto`.
function acercarEn(vista: Vista, escalaPedida: number, punto: Punto): Vista {
  const escala = limitar(escalaPedida, 1, ESCALA_MAXIMA);
  const factor = escala / vista.escala;
  return {
    escala,
    x: punto.x - (punto.x - vista.x) * factor,
    y: punto.y - (punto.y - vista.y) * factor,
  };
}

// Miniatura que, al tocarla, abre la imagen a pantalla completa sobre negro.
// Se acerca con doble toque, pellizco, clic, rueda o los botones + y −, y con
// zoom se mueve arrastrando. Se cierra con la X o con Escape (<dialog> nativo).
export function ImagenAmpliable({ url, descripcion, forma, sizes, precargar = false }: Props) {
  const refBoton = useRef<HTMLButtonElement>(null);
  const refVisor = useRef<HTMLDialogElement>(null);
  const refArea = useRef<HTMLDivElement>(null);

  const [abierto, setAbierto] = useState(false);
  const [base, setBase] = useState<Tamano>({ ancho: 0, alto: 0 });
  const [vista, setVista] = useState<Vista>({ escala: 1, x: 0, y: 0 });
  const [altaCalidad, setAltaCalidad] = useState(false);
  const [arrastrando, setArrastrando] = useState(false);

  // Copias para leer el valor actual durante los gestos, sin esperar a React.
  const refBase = useRef(base);
  const refVista = useRef(vista);
  const refProporcion = useRef(PROPORCION_INICIAL);
  const punteros = useRef(new Map<number, Punto>());
  const gesto = useRef<{ vista: Vista; puntos: Punto[]; movido: boolean } | null>(null);
  const ultimoToque = useRef<{ tiempo: number; punto: Punto } | null>(null);

  function medirArea(): Tamano {
    const area = refArea.current;
    return { ancho: area?.clientWidth ?? 0, alto: area?.clientHeight ?? 0 };
  }

  // Tamaño de la imagen sin zoom. En el celular, todo el ancho de la pantalla.
  // En la computadora, entera en la pantalla, pero nunca más chica que en la página.
  function calcularBase(): Tamano {
    const area = medirArea();
    const proporcion = refProporcion.current;
    const esPantallaChica = area.ancho < 768 || window.matchMedia("(pointer: coarse)").matches;
    const anchoEntera = Math.min(area.ancho, area.alto / proporcion);
    const anchoEnPagina = refBoton.current?.getBoundingClientRect().width ?? 0;
    const ancho = esPantallaChica
      ? area.ancho
      : Math.min(area.ancho, Math.max(anchoEntera, anchoEnPagina));
    return { ancho, alto: ancho * proporcion };
  }

  function aplicarVista(nueva: Vista) {
    const ajustada = ajustarVista(nueva, refBase.current, medirArea());
    refVista.current = ajustada;
    setVista(ajustada);
    if (ajustada.escala > 1) setAltaCalidad(true);
  }

  function reiniciarVista() {
    const nuevaBase = calcularBase();
    refBase.current = nuevaBase;
    setBase(nuevaBase);
    aplicarVista({ escala: 1, x: 0, y: 0 });
  }

  function leerProporcion(imagen: HTMLImageElement | null | undefined) {
    if (imagen && imagen.naturalWidth > 0) {
      refProporcion.current = imagen.naturalHeight / imagen.naturalWidth;
      return true;
    }
    return false;
  }

  function abrir() {
    leerProporcion(refBoton.current?.querySelector("img"));
    refVisor.current?.showModal();
    setAbierto(true);
    reiniciarVista();
  }

  function cerrar() {
    refVisor.current?.close();
  }

  // También se llama al cerrar con Escape.
  function alCerrar() {
    setAbierto(false);
    setArrastrando(false);
    punteros.current.clear();
    gesto.current = null;
    ultimoToque.current = null;
  }

  // Si la imagen de la página no había cargado, la proporción llega acá.
  function alCargarImagenVisor(imagen: HTMLImageElement) {
    const proporcionAnterior = refProporcion.current;
    if (leerProporcion(imagen) && Math.abs(refProporcion.current - proporcionAnterior) > 0.01) {
      reiniciarVista();
    }
  }

  function puntoEnArea(evento: { clientX: number; clientY: number }): Punto {
    const rect = refArea.current?.getBoundingClientRect();
    return { x: evento.clientX - (rect?.left ?? 0), y: evento.clientY - (rect?.top ?? 0) };
  }

  function centroDelArea(): Punto {
    const area = medirArea();
    return { x: area.ancho / 2, y: area.alto / 2 };
  }

  function alternarZoom(punto: Punto) {
    const actual = refVista.current;
    aplicarVista(acercarEn(actual, actual.escala > 1 ? 1 : ESCALA_LECTURA, punto));
  }

  function empezarGesto(movido: boolean) {
    gesto.current = {
      vista: refVista.current,
      puntos: [...punteros.current.values()],
      movido,
    };
  }

  function alApoyar(evento: EventoPuntero<HTMLDivElement>) {
    if (evento.pointerType === "mouse" && evento.button !== 0) return;
    evento.currentTarget.setPointerCapture(evento.pointerId);
    punteros.current.set(evento.pointerId, puntoEnArea(evento));
    // Con dos dedos ya no es un toque.
    empezarGesto(punteros.current.size > 1);
  }

  function alMover(evento: EventoPuntero<HTMLDivElement>) {
    if (!punteros.current.has(evento.pointerId) || !gesto.current) return;
    punteros.current.set(evento.pointerId, puntoEnArea(evento));
    const inicio = gesto.current;
    const puntos = [...punteros.current.values()];

    if (puntos.length >= 2 && inicio.puntos.length >= 2) {
      // Pellizco: escala según cuánto se separan los dedos, y se mueve con ellos.
      const distanciaInicial = distancia(inicio.puntos[0], inicio.puntos[1]);
      if (distanciaInicial === 0) return;
      const escala = limitar(
        inicio.vista.escala * (distancia(puntos[0], puntos[1]) / distanciaInicial),
        1,
        ESCALA_MAXIMA,
      );
      const medioInicial = puntoMedio(inicio.puntos[0], inicio.puntos[1]);
      const medio = puntoMedio(puntos[0], puntos[1]);
      const factor = escala / inicio.vista.escala;
      aplicarVista({
        escala,
        x: medio.x - (medioInicial.x - inicio.vista.x) * factor,
        y: medio.y - (medioInicial.y - inicio.vista.y) * factor,
      });
      inicio.movido = true;
    } else if (puntos.length === 1 && inicio.puntos.length === 1) {
      const dx = puntos[0].x - inicio.puntos[0].x;
      const dy = puntos[0].y - inicio.puntos[0].y;
      if (!inicio.movido && Math.hypot(dx, dy) < DISTANCIA_TOQUE_PX) return;
      inicio.movido = true;
      setArrastrando(true);
      aplicarVista({ ...inicio.vista, x: inicio.vista.x + dx, y: inicio.vista.y + dy });
    }
  }

  function alSoltar(evento: EventoPuntero<HTMLDivElement>) {
    if (!punteros.current.has(evento.pointerId)) return;
    const fueToque = gesto.current !== null && !gesto.current.movido;
    punteros.current.delete(evento.pointerId);
    setArrastrando(false);

    // Quedó un dedo apoyado después de pellizcar: sigue moviendo, no es un toque.
    if (punteros.current.size > 0) {
      empezarGesto(true);
      return;
    }
    gesto.current = null;
    if (!fueToque || evento.type === "pointercancel") return;

    const punto = puntoEnArea(evento);
    // Con el ratón alcanza un clic; con el dedo, doble toque.
    if (evento.pointerType === "mouse") {
      alternarZoom(punto);
      return;
    }
    const anterior = ultimoToque.current;
    const ahora = performance.now();
    if (
      anterior &&
      ahora - anterior.tiempo < TIEMPO_DOBLE_TOQUE_MS &&
      distancia(anterior.punto, punto) < DISTANCIA_DOBLE_TOQUE_PX
    ) {
      ultimoToque.current = null;
      alternarZoom(punto);
    } else {
      ultimoToque.current = { tiempo: ahora, punto };
    }
  }

  // Rueda del ratón o trackpad: mueve la imagen; pellizco en el trackpad
  // (o Ctrl + rueda): acerca. Se registra a mano para poder frenar el scroll.
  useEffect(() => {
    const area = refArea.current;
    if (!abierto || !area) return;

    function alGirarRueda(evento: WheelEvent) {
      evento.preventDefault();
      const actual = refVista.current;
      if (evento.ctrlKey) {
        aplicarVista(acercarEn(actual, actual.escala * Math.exp(-evento.deltaY / 100), puntoEnArea(evento)));
      } else {
        aplicarVista({ ...actual, x: actual.x - evento.deltaX, y: actual.y - evento.deltaY });
      }
    }
    // Al girar el celular o cambiar el tamaño de la ventana, vuelve a empezar.
    function alCambiarTamano() {
      reiniciarVista();
    }

    area.addEventListener("wheel", alGirarRueda, { passive: false });
    window.addEventListener("resize", alCambiarTamano);
    return () => {
      area.removeEventListener("wheel", alGirarRueda);
      window.removeEventListener("resize", alCambiarTamano);
    };
    // Las funciones leen todo de refs: alcanza con volver a registrar al abrir.
  }, [abierto]);

  const estiloBotonVisor =
    "inline-flex h-12 w-12 cursor-pointer items-center justify-center rounded-sm border border-linea-fuerte bg-fondo/90 text-texto disabled:cursor-not-allowed disabled:opacity-40";
  const cursor =
    vista.escala > 1 ? (arrastrando ? "cursor-grabbing" : "cursor-grab") : "cursor-zoom-in";

  return (
    <>
      <button
        ref={refBoton}
        type="button"
        onClick={abrir}
        aria-label={`Ver en grande: ${descripcion}`}
        className={
          forma === "flyer"
            ? "group relative block aspect-[4/5] w-full cursor-zoom-in bg-fondo"
            : "group relative block w-full cursor-zoom-in rounded-sm border border-linea-fuerte bg-fondo"
        }
      >
        {forma === "flyer" ? (
          // Flyer entero (object-contain), sea vertical o cuadrado.
          <Image src={url} alt="" fill sizes={sizes} preload={precargar} className="object-contain" />
        ) : (
          <Image
            src={url}
            alt=""
            width={2800}
            height={2800}
            sizes={sizes}
            preload={precargar}
            className="h-auto w-full rounded-sm"
          />
        )}
        <span className="absolute right-2 bottom-2 rounded-sm border border-linea-fuerte bg-fondo/85 px-2 py-1 text-[0.7rem] uppercase tracking-[0.15em] text-texto opacity-90 group-hover:border-acento">
          Ampliar
        </span>
      </button>

      <dialog
        ref={refVisor}
        aria-label={descripcion}
        onClose={alCerrar}
        className="visor-imagen fixed inset-0 m-0 h-dvh max-h-none w-screen max-w-none overflow-hidden bg-black p-0"
      >
        <div
          ref={refArea}
          onPointerDown={alApoyar}
          onPointerMove={alMover}
          onPointerUp={alSoltar}
          onPointerCancel={alSoltar}
          className={`relative h-full w-full touch-none overflow-hidden select-none ${cursor}`}
        >
          {abierto && base.ancho > 0 && (
            // Se cambia el tamaño (no se estira con transform) para que el
            // navegador dibuje la imagen nítida en cada nivel de zoom.
            <div
              className="absolute top-0 left-0"
              style={{
                width: base.ancho * vista.escala,
                height: base.alto * vista.escala,
                transform: `translate(${vista.x}px, ${vista.y}px)`,
              }}
            >
              {/* La misma versión que en la página: ya está descargada. */}
              <Image
                src={url}
                alt={descripcion}
                fill
                sizes={sizes}
                draggable={false}
                onLoad={(evento) => alCargarImagenVisor(evento.currentTarget)}
                className="object-contain"
              />
              {/* Con zoom, encima, la versión grande y de mejor calidad. */}
              {altaCalidad && (
                <Image
                  src={url}
                  alt=""
                  fill
                  sizes={SIZES_ALTA_CALIDAD}
                  quality={90}
                  draggable={false}
                  className="object-contain"
                />
              )}
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={cerrar}
          autoFocus
          aria-label="Cerrar"
          className={`${estiloBotonVisor} fixed top-[max(0.75rem,env(safe-area-inset-top))] right-[max(0.75rem,env(safe-area-inset-right))]`}
        >
          <svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.75">
            <path d="M6 6l12 12M18 6 6 18" />
          </svg>
        </button>

        <div className="fixed right-[max(0.75rem,env(safe-area-inset-right))] bottom-[max(0.75rem,env(safe-area-inset-bottom))] flex gap-2">
          <button
            type="button"
            onClick={() => aplicarVista(acercarEn(refVista.current, refVista.current.escala / PASO_BOTONES, centroDelArea()))}
            disabled={vista.escala <= 1}
            aria-label="Alejar"
            className={estiloBotonVisor}
          >
            <svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.75">
              <path d="M5 12h14" />
            </svg>
          </button>
          <button
            type="button"
            onClick={() => aplicarVista(acercarEn(refVista.current, refVista.current.escala * PASO_BOTONES, centroDelArea()))}
            disabled={vista.escala >= ESCALA_MAXIMA}
            aria-label="Acercar"
            className={estiloBotonVisor}
          >
            <svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.75">
              <path d="M5 12h14M12 5v14" />
            </svg>
          </button>
        </div>

        {vista.escala === 1 && (
          <p className="pointer-events-none fixed bottom-[max(1.4rem,calc(env(safe-area-inset-bottom)+0.65rem))] left-[max(0.75rem,env(safe-area-inset-left))] max-w-[calc(100vw-9.5rem)] rounded-sm bg-fondo/80 px-2 py-1 text-xs text-apagado">
            <span className="pointer-fine:hidden">Tocá dos veces o pellizcá para acercar</span>
            <span className="hidden pointer-fine:inline">Clic para acercar</span>
          </p>
        )}
      </dialog>
    </>
  );
}
