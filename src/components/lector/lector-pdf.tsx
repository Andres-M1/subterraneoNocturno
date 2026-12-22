"use client";

import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type KeyboardEvent,
  type PointerEvent,
} from "react";
import type { PDFDocumentProxy } from "./documento-pdf";
import { usarPantallaCompleta } from "./pantalla-completa";
import {
  SIN_ZOOM,
  distancia,
  limitarZoom,
  nivelSiguiente,
  puntoMedio,
  zoomAlrededorDe,
  type Punto,
  type Tamano,
  type Zoom,
} from "./zoom";

type Props = {
  pdfUrl: string;
  tamanoPdf: number | null;
  titulo: string;
};

// Un pliego es lo que se ve a la vez: una página en el celular, dos en la compu.
type Pliego = { izquierda: number | null; derecha: number | null };
type Animacion = { desde: number; hasta: number };
type ModuloPdf = typeof import("./documento-pdf");

// Gesto en curso sobre la hoja: un dedo (tocar, deslizar o mover con zoom)
// o dos (pellizco). "descartado" ignora el resto de un gesto ya resuelto.
type Gesto =
  | { tipo: "uno"; inicio: Punto; zoomInicial: Zoom; seMovio: boolean }
  | { tipo: "pellizco"; distanciaInicial: number; puntoInicial: Punto; zoomInicial: Zoom }
  | { tipo: "descartado" };

const CONSULTA_COMPU = "(min-width: 768px)";
const CONSULTA_SIN_MOVIMIENTO = "(prefers-reduced-motion: reduce)";
const CONSULTA_TACTIL = "(pointer: coarse)";
const DURACION_VUELTA_MS = 550;
const DURACION_ZOOM_MS = 150;
const DISTANCIA_MINIMA_DESLIZAR = 50;
// Menos que esto, entre apoyar y soltar, cuenta como un toque.
const DISTANCIA_MAXIMA_TOQUE = 10;
const ANCHO_MAXIMO_PIXELES = 2400;
const CURVA_VUELTA = "cubic-bezier(0.645, 0.045, 0.355, 1)";
// Alto que se reserva debajo de la hoja para los botones y un margen,
// así en la compu la hoja y los botones entran juntos en la pantalla.
const ALTO_RESERVADO = "6rem";
// Espera tras el último cambio de zoom antes de redibujar nítido.
const ESPERA_REDIBUJO_ZOOM_MS = 250;
// Tope por página al redibujar con zoom. Cada página ocupa dos copias
// (la imagen y su canvas), a 4 bytes por píxel: 4 M píxeles ≈ 32 MB.
const ANCHO_MAXIMO_ZOOM = 4096;
const PIXELES_MAXIMOS_CELULAR = 4_000_000;
const PIXELES_MAXIMOS_COMPU = 8_000_000;

const estiloBoton =
  "min-h-11 min-w-11 cursor-pointer rounded border border-texto/40 px-4 disabled:cursor-default disabled:opacity-40";

function usarConsultaDeMedios(consulta: string) {
  return useSyncExternalStore(
    (avisar) => {
      const lista = window.matchMedia(consulta);
      lista.addEventListener("change", avisar);
      return () => lista.removeEventListener("change", avisar);
    },
    () => window.matchMedia(consulta).matches,
    () => false,
  );
}

// En dos páginas, como una revista: la portada sola a la derecha,
// después 2-3, 4-5, etc.
function armarPliegos(totalPaginas: number, dosPaginas: boolean): Pliego[] {
  if (!dosPaginas) {
    return Array.from({ length: totalPaginas }, (_, indice) => ({
      izquierda: null,
      derecha: indice + 1,
    }));
  }
  const pliegos: Pliego[] = [{ izquierda: null, derecha: 1 }];
  for (let pagina = 2; pagina <= totalPaginas; pagina += 2) {
    pliegos.push({
      izquierda: pagina,
      derecha: pagina + 1 <= totalPaginas ? pagina + 1 : null,
    });
  }
  return pliegos;
}

function primeraPagina(pliego: Pliego) {
  return (pliego.izquierda ?? pliego.derecha) as number;
}

function paginasDe(pliego: Pliego | undefined) {
  return pliego ? [pliego.izquierda, pliego.derecha].filter((p) => p !== null) : [];
}

// Cuánto correr el libro para que una página sola quede centrada:
// media página (un cuarto del ancho del libro) hacia el lado vacío.
function desplazamientoDe(pliego: Pliego | undefined) {
  if (!pliego) return "0%";
  if (pliego.izquierda === null && pliego.derecha !== null) return "-25%";
  if (pliego.derecha === null && pliego.izquierda !== null) return "25%";
  return "0%";
}

const redondearA256 = (pixeles: number) => Math.ceil(pixeles / 256) * 256;

export function LectorPdf({ pdfUrl, tamanoPdf, titulo }: Props) {
  const esCompu = usarConsultaDeMedios(CONSULTA_COMPU);
  const sinMovimiento = usarConsultaDeMedios(CONSULTA_SIN_MOVIMIENTO);
  const esTactil = usarConsultaDeMedios(CONSULTA_TACTIL);

  const [estado, setEstado] = useState<"cargando" | "listo" | "error">("cargando");
  const [documento, setDocumento] = useState<PDFDocumentProxy | null>(null);
  const moduloPdf = useRef<ModuloPdf | null>(null);
  const [proporcionPagina, setProporcionPagina] = useState(1 / Math.SQRT2);
  // La primera página visible: se mantiene al pasar de una a dos páginas
  // y al entrar o salir de pantalla completa.
  const [paginaAncla, setPaginaAncla] = useState(1);
  const [animacion, setAnimacion] = useState<Animacion | null>(null);
  // Páginas ya dibujadas. Se guardan en un ref y un contador avisa a React.
  const imagenes = useRef(new Map<number, { imagen: ImageBitmap; ancho: number }>());
  const [, setVersionImagenes] = useState(0);
  // Tamaños en píxeles CSS: la hoja (marco) y el espacio disponible (área).
  const [tamanoMarco, setTamanoMarco] = useState<Tamano>({ ancho: 0, alto: 0 });
  const [tamanoArea, setTamanoArea] = useState<Tamano>({ ancho: 0, alto: 0 });
  const [densidad, setDensidad] = useState(1);

  const [zoom, setZoom] = useState<Zoom>(SIN_ZOOM);
  // La escala con la que se redibuja, cuando el zoom se queda quieto.
  const [escalaAsentada, setEscalaAsentada] = useState(1);
  const [conGesto, setConGesto] = useState(false);

  const lector = useRef<HTMLElement>(null);
  const area = useRef<HTMLDivElement>(null);
  const marco = useRef<HTMLDivElement>(null);
  const hoja = useRef<HTMLDivElement>(null);
  const botonPantallaCompleta = useRef<HTMLButtonElement>(null);
  const punteros = useRef(new Map<number, Punto>());
  const gesto = useRef<Gesto | null>(null);

  const pantalla = usarPantallaCompleta(lector, () => {
    setZoom(SIN_ZOOM);
    botonPantallaCompleta.current?.focus();
  });
  const enPantallaCompleta = pantalla.modo !== null;

  const totalPaginas = documento?.numPages ?? 0;
  const tieneUnaPagina = totalPaginas === 1;
  // Un PDF de una sola página se muestra como una página, también en la compu.
  const dosPaginas = esCompu && !tieneUnaPagina;
  const pliegos = armarPliegos(totalPaginas, dosPaginas);
  const indiceActual = Math.max(
    0,
    pliegos.findIndex((pliego) => paginasDe(pliego).includes(paginaAncla)),
  );

  // Abrir el PDF.
  useEffect(() => {
    let cancelado = false;
    let tareaDeCarga: ReturnType<ModuloPdf["abrirPdf"]> | null = null;
    const alFallar = () => !cancelado && setEstado("error");

    import("./documento-pdf")
      .then(async (modulo) => {
        if (cancelado) return;
        moduloPdf.current = modulo;
        tareaDeCarga = modulo.abrirPdf(pdfUrl, tamanoPdf, alFallar);
        const documentoAbierto = await tareaDeCarga.promise;
        const proporcion = await modulo.proporcionDePagina(documentoAbierto);
        if (cancelado) return;
        setProporcionPagina(proporcion);
        setDocumento(documentoAbierto);
        setEstado("listo");
      })
      .catch((error) => {
        if (cancelado) return;
        console.error("No se pudo abrir el PDF:", error);
        alFallar();
      });

    const imagenesGuardadas = imagenes.current;
    return () => {
      cancelado = true;
      tareaDeCarga?.destroy();
      for (const { imagen } of imagenesGuardadas.values()) imagen.close();
      imagenesGuardadas.clear();
    };
  }, [pdfUrl, tamanoPdf]);

  // Medir la hoja y el espacio disponible.
  useEffect(() => {
    const elementoMarco = marco.current;
    const elementoArea = area.current;
    if (!elementoMarco || !elementoArea) return;
    const observador = new ResizeObserver((entradas) => {
      // Hasta 2x: más nitidez no se nota y gasta mucha memoria en el celular.
      setDensidad(Math.min(window.devicePixelRatio || 1, 2));
      for (const { target, contentRect } of entradas) {
        const tamano = { ancho: contentRect.width, alto: contentRect.height };
        if (target === elementoMarco) setTamanoMarco(tamano);
        else setTamanoArea(tamano);
      }
    });
    observador.observe(elementoMarco);
    observador.observe(elementoArea);
    return () => observador.disconnect();
  }, []);

  // El redibujo nítido espera a que el zoom se quede quieto.
  useEffect(() => {
    if (zoom.escala === 1) {
      setEscalaAsentada(1);
      return;
    }
    const espera = setTimeout(() => setEscalaAsentada(zoom.escala), ESPERA_REDIBUJO_ZOOM_MS);
    return () => clearTimeout(espera);
  }, [zoom.escala]);

  // Ancho de dibujo de una página: el normal y el de las visibles con zoom.
  // Se redondea para no volver a dibujar por cambios mínimos de tamaño.
  const anchoPixeles = Math.min(
    ANCHO_MAXIMO_PIXELES,
    redondearA256((tamanoMarco.ancho * densidad) / (dosPaginas ? 2 : 1)),
  );
  const pixelesMaximos = esTactil ? PIXELES_MAXIMOS_CELULAR : PIXELES_MAXIMOS_COMPU;
  // Con superficie = ancho × alto y alto = ancho / proporción.
  const anchoTopePorMemoria = Math.floor(Math.sqrt(pixelesMaximos * proporcionPagina));
  const anchoConZoom =
    escalaAsentada > 1
      ? Math.max(
          anchoPixeles,
          Math.min(ANCHO_MAXIMO_ZOOM, anchoTopePorMemoria, redondearA256(anchoPixeles * escalaAsentada)),
        )
      : anchoPixeles;

  // Dibujar solo el pliego actual y los vecinos; liberar los lejanos.
  // Las páginas visibles van a la resolución del zoom; el resto, a la normal.
  useEffect(() => {
    const modulo = moduloPdf.current;
    if (!documento || !modulo || anchoPixeles === 0) return;
    let cancelado = false;

    const visibles = paginasDe(pliegos[indiceActual]);
    const paginasNecesarias = [
      ...visibles,
      ...paginasDe(pliegos[indiceActual + 1]),
      ...paginasDe(pliegos[indiceActual - 1]),
    ];
    const paginasAConservar = new Set([
      ...paginasNecesarias,
      ...paginasDe(pliegos[indiceActual + 2]),
      ...paginasDe(pliegos[indiceActual - 2]),
    ]);

    for (const [pagina, { imagen }] of imagenes.current) {
      if (!paginasAConservar.has(pagina)) {
        imagen.close();
        imagenes.current.delete(pagina);
      }
    }

    (async () => {
      for (const pagina of paginasNecesarias) {
        const anchoObjetivo = visibles.includes(pagina) ? anchoConZoom : anchoPixeles;
        // También se redibuja más chica: así se libera la memoria del zoom.
        if (imagenes.current.get(pagina)?.ancho === anchoObjetivo) continue;
        const imagen = await modulo.dibujarPagina(documento, pagina, anchoObjetivo);
        if (cancelado) {
          imagen.close();
          return;
        }
        imagenes.current.get(pagina)?.imagen.close();
        imagenes.current.set(pagina, { imagen, ancho: anchoObjetivo });
        setVersionImagenes((version) => version + 1);
      }
    })().catch((error) => {
      if (cancelado) return;
      console.error("No se pudo dibujar una página:", error);
      setEstado("error");
    });

    return () => {
      cancelado = true;
    };
    // pliegos se deriva de totalPaginas y dosPaginas.
  }, [documento, indiceActual, dosPaginas, anchoPixeles, anchoConZoom]);

  function irA(indiceDestino: number) {
    if (animacion || indiceDestino < 0 || indiceDestino >= pliegos.length) return;
    // Al cambiar de hoja, el zoom vuelve al inicial.
    setZoom(SIN_ZOOM);
    if (sinMovimiento) {
      // Con "reducir movimiento", el cambio es instantáneo.
      setPaginaAncla(primeraPagina(pliegos[indiceDestino]));
    } else {
      setAnimacion({ desde: indiceActual, hasta: indiceDestino });
    }
  }
  const avanzar = () => irA(indiceActual + 1);
  const retroceder = () => irA(indiceActual - 1);

  // La hoja gira sobre el lomo: hacia la izquierda al avanzar,
  // de vuelta a la derecha al retroceder. Solo se anima transform,
  // que el navegador resuelve en la placa de video.
  useLayoutEffect(() => {
    const elemento = hoja.current;
    if (!animacion || !elemento) return;
    const avanza = animacion.hasta > animacion.desde;
    const giro = [
      { transform: `rotateY(${avanza ? 0 : -180}deg)` },
      { transform: `rotateY(${avanza ? -180 : 0}deg)` },
    ];
    const vuelta = elemento.animate(giro, {
      duration: DURACION_VUELTA_MS,
      easing: CURVA_VUELTA,
      fill: "forwards",
    });
    vuelta.finished
      .then(() => {
        setPaginaAncla(primeraPagina(pliegos[animacion.hasta]));
        setAnimacion(null);
      })
      .catch(() => {});
    return () => vuelta.cancel();
  }, [animacion]);

  const limitar = (zoomNuevo: Zoom) => limitarZoom(zoomNuevo, tamanoMarco, tamanoArea);

  function cambiarZoom(direccion: 1 | -1) {
    setZoom((actual) => {
      const escala = nivelSiguiente(actual.escala, direccion);
      // Desde el centro de la pantalla.
      return limitar(zoomAlrededorDe(actual, escala, { x: 0, y: 0 }, { x: 0, y: 0 }));
    });
  }

  // Posición de un puntero respecto del centro del área.
  function relativoAlCentro(punto: Punto): Punto {
    const rect = area.current?.getBoundingClientRect();
    if (!rect) return punto;
    return { x: punto.x - (rect.left + rect.width / 2), y: punto.y - (rect.top + rect.height / 2) };
  }

  function alPresionarTecla(evento: KeyboardEvent) {
    if (evento.key === "ArrowRight") {
      evento.preventDefault();
      avanzar();
    } else if (evento.key === "ArrowLeft") {
      evento.preventDefault();
      retroceder();
    } else if (enPantallaCompleta && (evento.key === "+" || evento.key === "=")) {
      evento.preventDefault();
      cambiarZoom(1);
    } else if (enPantallaCompleta && evento.key === "-") {
      evento.preventDefault();
      cambiarZoom(-1);
    } else if (
      !enPantallaCompleta &&
      evento.target === marco.current &&
      (evento.key === "Enter" || evento.key === " ")
    ) {
      evento.preventDefault();
      pantalla.abrir();
    }
  }

  function alApoyar(evento: PointerEvent<HTMLDivElement>) {
    evento.currentTarget.setPointerCapture(evento.pointerId);
    const punto = { x: evento.clientX, y: evento.clientY };
    punteros.current.set(evento.pointerId, punto);
    setConGesto(true);

    if (punteros.current.size === 1) {
      gesto.current = { tipo: "uno", inicio: punto, zoomInicial: zoom, seMovio: false };
    } else if (punteros.current.size === 2 && enPantallaCompleta) {
      const [a, b] = [...punteros.current.values()];
      gesto.current = {
        tipo: "pellizco",
        distanciaInicial: distancia(a, b),
        puntoInicial: relativoAlCentro(puntoMedio(a, b)),
        zoomInicial: zoom,
      };
    } else {
      // Dos dedos fuera de pantalla completa: no es ni toque ni deslizamiento.
      gesto.current = { tipo: "descartado" };
    }
  }

  function alMover(evento: PointerEvent<HTMLDivElement>) {
    if (!punteros.current.has(evento.pointerId)) return;
    const punto = { x: evento.clientX, y: evento.clientY };
    punteros.current.set(evento.pointerId, punto);
    const actual = gesto.current;

    if (actual?.tipo === "pellizco" && punteros.current.size >= 2) {
      const [a, b] = [...punteros.current.values()];
      const escala = actual.zoomInicial.escala * (distancia(a, b) / actual.distanciaInicial);
      setZoom(
        limitar(
          zoomAlrededorDe(actual.zoomInicial, escala, actual.puntoInicial, relativoAlCentro(puntoMedio(a, b))),
        ),
      );
    } else if (actual?.tipo === "uno") {
      const desplazamientoX = punto.x - actual.inicio.x;
      const desplazamientoY = punto.y - actual.inicio.y;
      if (Math.hypot(desplazamientoX, desplazamientoY) > DISTANCIA_MAXIMA_TOQUE) actual.seMovio = true;
      // Con zoom, arrastrar mueve la hoja en vez de pasarla.
      if (enPantallaCompleta && actual.zoomInicial.escala > 1) {
        setZoom(
          limitar({
            ...actual.zoomInicial,
            x: actual.zoomInicial.x + desplazamientoX,
            y: actual.zoomInicial.y + desplazamientoY,
          }),
        );
      }
    }
  }

  function alSoltar(evento: PointerEvent<HTMLDivElement>) {
    if (!punteros.current.has(evento.pointerId)) return;
    punteros.current.delete(evento.pointerId);
    const actual = gesto.current;
    if (punteros.current.size === 0) {
      gesto.current = null;
      setConGesto(false);
    } else if (actual?.tipo === "pellizco") {
      // Al levantar un dedo del pellizco, lo que siga no pasa de hoja.
      gesto.current = { tipo: "descartado" };
    }
    if (actual?.tipo !== "uno" || evento.type === "pointercancel") return;

    if (!actual.seMovio) {
      // Un toque o clic sin arrastrar abre la pantalla completa.
      if (!enPantallaCompleta) pantalla.abrir();
      return;
    }
    if (actual.zoomInicial.escala > 1) return;

    const distanciaX = evento.clientX - actual.inicio.x;
    const distanciaY = evento.clientY - actual.inicio.y;
    // Solo cuenta un gesto claramente horizontal, para no molestar al scroll.
    if (
      Math.abs(distanciaX) < DISTANCIA_MINIMA_DESLIZAR ||
      Math.abs(distanciaX) < Math.abs(distanciaY) * 1.5
    ) {
      return;
    }
    if (distanciaX < 0) avanzar();
    else retroceder();
  }

  if (estado === "error") {
    return (
      <p role="alert" className="py-8 text-center">
        No pudimos mostrar el lector.{" "}
        <a href={pdfUrl} target="_blank" rel="noopener noreferrer" className="underline">
          Abrir el PDF
        </a>
      </p>
    );
  }

  // Qué se ve debajo y qué hay en cada cara de la hoja que gira.
  const pliegoActual = pliegos[indiceActual];
  let base: Pliego = pliegoActual ?? { izquierda: null, derecha: null };
  let hojaFrente: number | null = null;
  let hojaDorso: number | null = null;
  if (animacion) {
    const desde = pliegos[animacion.desde];
    const hasta = pliegos[animacion.hasta];
    if (animacion.hasta > animacion.desde) {
      base = { izquierda: desde.izquierda, derecha: hasta.derecha };
      hojaFrente = desde.derecha;
      hojaDorso = hasta.izquierda;
    } else {
      base = { izquierda: hasta.izquierda, derecha: desde.derecha };
      hojaFrente = hasta.derecha;
      hojaDorso = desde.izquierda;
    }
  }

  const proporcionLibro = proporcionPagina * (dosPaginas ? 2 : 1);
  const paginasVisibles = paginasDe(pliegoActual);
  const textoPosicion =
    paginasVisibles.length === 2
      ? `Páginas ${paginasVisibles[0]} y ${paginasVisibles[1]} de ${totalPaginas}`
      : `Página ${paginasVisibles[0] ?? 1} de ${totalPaginas}`;
  const anchoCara = dosPaginas ? "w-1/2" : "w-full";
  const imagenDe = (pagina: number | null) =>
    pagina === null ? undefined : imagenes.current.get(pagina)?.imagen;
  // Durante la vuelta, el libro ya se corre hacia donde va a quedar:
  // al abrir la tapa se desliza junto con la hoja hasta el lomo.
  const desplazamiento = dosPaginas
    ? desplazamientoDe(pliegos[animacion ? animacion.hasta : indiceActual])
    : "0%";

  // Tamaño de la hoja: en pantalla completa, lo más grande que entre;
  // en la compu, que entre en el alto con los botones; en el celular, todo el ancho.
  let anchoMarco = "100%";
  if (enPantallaCompleta && tamanoArea.ancho > 0) {
    anchoMarco = `${Math.min(tamanoArea.ancho, tamanoArea.alto * proporcionLibro)}px`;
  } else if (!enPantallaCompleta && esCompu) {
    anchoMarco = `min(100%, calc((100svh - ${ALTO_RESERVADO}) * ${proporcionLibro}))`;
  }

  // Los márgenes respetan la muesca y la barra inferior del iPhone.
  const estiloPantallaCompleta = {
    paddingTop: "max(0.5rem, env(safe-area-inset-top))",
    paddingBottom: "max(0.5rem, env(safe-area-inset-bottom))",
    paddingLeft: "max(0.5rem, env(safe-area-inset-left))",
    paddingRight: "max(0.5rem, env(safe-area-inset-right))",
  };

  return (
    <section
      ref={lector}
      aria-label={`Lector de ${titulo}`}
      {...(enPantallaCompleta ? { role: "dialog", "aria-modal": true } : {})}
      onKeyDown={alPresionarTecla}
      className={
        enPantallaCompleta
          ? "fixed inset-0 z-50 flex flex-col gap-2 bg-fondo"
          : "flex flex-col items-center gap-4"
      }
      style={enPantallaCompleta ? estiloPantallaCompleta : undefined}
    >
      {enPantallaCompleta && (
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => cambiarZoom(-1)}
              disabled={zoom.escala <= 1}
              aria-label="Alejar"
              className={`${estiloBoton} px-0 text-xl`}
            >
              −
            </button>
            <p aria-live="polite" className="min-w-14 text-center text-sm">
              {Math.round(zoom.escala * 100)} %
            </p>
            <button
              type="button"
              onClick={() => cambiarZoom(1)}
              disabled={zoom.escala >= 4}
              aria-label="Acercar"
              className={`${estiloBoton} px-0 text-xl`}
            >
              +
            </button>
          </div>
          <button type="button" data-enfoque-inicial onClick={pantalla.cerrar} className={estiloBoton}>
            Cerrar
          </button>
        </div>
      )}

      <div
        ref={area}
        className={
          enPantallaCompleta
            ? "relative flex min-h-0 w-full flex-1 items-center justify-center overflow-hidden"
            : "flex w-full justify-center"
        }
      >
        <div
          ref={marco}
          tabIndex={0}
          aria-label={
            enPantallaCompleta
              ? "Páginas del número. Flechas para pasar de hoja, + y − para el zoom."
              : tieneUnaPagina
                ? "Página del número. Enter para verla en pantalla completa."
                : "Páginas del número. Flechas para pasar de hoja, Enter para pantalla completa."
          }
          onPointerDown={alApoyar}
          onPointerMove={alMover}
          onPointerUp={alSoltar}
          onPointerCancel={alSoltar}
          className={`relative shrink-0 select-none outline-offset-4 focus-visible:outline-2 focus-visible:outline-texto ${
            enPantallaCompleta ? "touch-none" : "cursor-zoom-in touch-pan-y"
          } ${zoom.escala > 1 ? "cursor-grab" : ""}`}
          style={{ width: anchoMarco, aspectRatio: proporcionLibro }}
        >
          {estado === "cargando" ? (
            <p className="flex h-full items-center justify-center bg-texto/5">Cargando el lector…</p>
          ) : (
            <div
              className="absolute inset-0"
              style={{
                transform: `translate(${zoom.x}px, ${zoom.y}px) scale(${zoom.escala})`,
                transition:
                  sinMovimiento || conGesto ? "none" : `transform ${DURACION_ZOOM_MS}ms ease-out`,
              }}
            >
              <div
                className="absolute inset-0"
                style={{
                  perspective: "2500px",
                  transform: `translateX(${desplazamiento})`,
                  // Con "reducir movimiento", sin animación.
                  transition: sinMovimiento
                    ? "none"
                    : `transform ${DURACION_VUELTA_MS}ms ${CURVA_VUELTA}`,
                }}
              >
                <div className="absolute inset-0 flex">
                  {dosPaginas && (
                    <CaraPagina
                      imagen={imagenDe(base.izquierda)}
                      vacia={base.izquierda === null}
                      clase="w-1/2"
                    />
                  )}
                  <CaraPagina imagen={imagenDe(base.derecha)} vacia={base.derecha === null} clase={anchoCara} />
                </div>
                {animacion && (
                  <div
                    ref={hoja}
                    className={`absolute top-0 right-0 h-full ${anchoCara}`}
                    style={{
                      transformOrigin: "left center",
                      transformStyle: "preserve-3d",
                      willChange: "transform",
                    }}
                  >
                    <div className="absolute inset-0 shadow-xl [backface-visibility:hidden]">
                      <CaraPagina imagen={imagenDe(hojaFrente)} vacia={hojaFrente === null} clase="h-full w-full" />
                    </div>
                    {hojaDorso !== null && (
                      <div className="absolute inset-0 shadow-xl [backface-visibility:hidden] [transform:rotateY(180deg)]">
                        <CaraPagina imagen={imagenDe(hojaDorso)} vacia={false} clase="h-full w-full" />
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      <div
        className={`flex w-full flex-wrap items-center justify-between gap-2 ${
          enPantallaCompleta ? "mx-auto max-w-md" : "max-w-md md:max-w-2xl"
        }`}
      >
        {!tieneUnaPagina && (
          <button
            type="button"
            onClick={retroceder}
            disabled={estado !== "listo" || indiceActual === 0}
            className={estiloBoton}
          >
            Anterior
          </button>
        )}
        <p aria-live="polite" className="flex-1 text-center text-sm">
          {estado === "listo" ? textoPosicion : ""}
        </p>
        {!tieneUnaPagina && (
          <button
            type="button"
            onClick={avanzar}
            disabled={estado !== "listo" || indiceActual >= pliegos.length - 1}
            className={estiloBoton}
          >
            Siguiente
          </button>
        )}
        {!enPantallaCompleta && (
          <button
            ref={botonPantallaCompleta}
            type="button"
            onClick={pantalla.abrir}
            disabled={estado !== "listo"}
            className={`${estiloBoton} order-last w-full md:order-none md:w-auto`}
          >
            Pantalla completa
          </button>
        )}
      </div>

      <noscript>
        <a href={pdfUrl} className="underline">
          Abrir el PDF
        </a>
      </noscript>
    </section>
  );
}

// Una página: copia la imagen ya dibujada en su propio canvas.
function CaraPagina({
  imagen,
  vacia,
  clase,
}: {
  imagen: ImageBitmap | undefined;
  vacia: boolean;
  clase: string;
}) {
  const lienzo = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const elemento = lienzo.current;
    if (!elemento || !imagen) return;
    elemento.width = imagen.width;
    elemento.height = imagen.height;
    elemento.getContext("2d")?.drawImage(imagen, 0, 0);
  }, [imagen]);

  if (vacia) return <div className={clase} />;
  return (
    <div className={`${clase} h-full bg-white`}>
      {imagen ? (
        <canvas ref={lienzo} aria-hidden className="block h-full w-full object-contain" />
      ) : (
        <div className="h-full w-full bg-texto/10 motion-safe:animate-pulse" />
      )}
    </div>
  );
}
