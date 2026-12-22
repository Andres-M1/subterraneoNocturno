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

type Props = {
  pdfUrl: string;
  tamanoPdf: number | null;
  titulo: string;
};

// Un pliego es lo que se ve a la vez: una página en el celular, dos en la compu.
type Pliego = { izquierda: number | null; derecha: number | null };
type Animacion = { desde: number; hasta: number };
type ModuloPdf = typeof import("./documento-pdf");

const CONSULTA_DOS_PAGINAS = "(min-width: 768px)";
const CONSULTA_SIN_MOVIMIENTO = "(prefers-reduced-motion: reduce)";
const DURACION_VUELTA_MS = 550;
const DISTANCIA_MINIMA_DESLIZAR = 50;
const ANCHO_MAXIMO_PIXELES = 2400;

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

export function LectorPdf({ pdfUrl, tamanoPdf, titulo }: Props) {
  const dosPaginas = usarConsultaDeMedios(CONSULTA_DOS_PAGINAS);
  const sinMovimiento = usarConsultaDeMedios(CONSULTA_SIN_MOVIMIENTO);

  const [estado, setEstado] = useState<"cargando" | "listo" | "error">("cargando");
  const [documento, setDocumento] = useState<PDFDocumentProxy | null>(null);
  const moduloPdf = useRef<ModuloPdf | null>(null);
  const [proporcionPagina, setProporcionPagina] = useState(1 / Math.SQRT2);
  // La primera página visible: se mantiene al pasar de una a dos páginas.
  const [paginaAncla, setPaginaAncla] = useState(1);
  const [animacion, setAnimacion] = useState<Animacion | null>(null);
  // Páginas ya dibujadas. Se guardan en un ref y un contador avisa a React.
  const imagenes = useRef(new Map<number, { imagen: ImageBitmap; ancho: number }>());
  const [, setVersionImagenes] = useState(0);
  // Ancho de una página en píxeles reales de la pantalla.
  const [anchoMarcoPixeles, setAnchoMarcoPixeles] = useState(0);

  const marco = useRef<HTMLDivElement>(null);
  const hoja = useRef<HTMLDivElement>(null);
  const inicioDeslizar = useRef<{ x: number; y: number } | null>(null);

  const totalPaginas = documento?.numPages ?? 0;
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

  // Medir el ancho disponible para dibujar las páginas con la nitidez justa.
  useEffect(() => {
    const elemento = marco.current;
    if (!elemento) return;
    const observador = new ResizeObserver(([entrada]) => {
      // Hasta 2x: más nitidez no se nota y gasta mucha memoria en el celular.
      const densidad = Math.min(window.devicePixelRatio || 1, 2);
      setAnchoMarcoPixeles(entrada.contentRect.width * densidad);
    });
    observador.observe(elemento);
    return () => observador.disconnect();
  }, []);

  // Se redondea para no volver a dibujar por cambios mínimos de tamaño.
  const anchoPixeles = Math.min(
    ANCHO_MAXIMO_PIXELES,
    Math.ceil(anchoMarcoPixeles / (dosPaginas ? 2 : 1) / 256) * 256,
  );

  // Dibujar solo el pliego actual y los vecinos; liberar los lejanos.

  useEffect(() => {
    const modulo = moduloPdf.current;
    if (!documento || !modulo || anchoPixeles === 0) return;
    let cancelado = false;

    const paginasNecesarias = [
      ...paginasDe(pliegos[indiceActual]),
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
        if ((imagenes.current.get(pagina)?.ancho ?? 0) >= anchoPixeles) continue;
        const imagen = await modulo.dibujarPagina(documento, pagina, anchoPixeles);
        if (cancelado) {
          imagen.close();
          return;
        }
        imagenes.current.get(pagina)?.imagen.close();
        imagenes.current.set(pagina, { imagen, ancho: anchoPixeles });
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
  }, [documento, indiceActual, dosPaginas, anchoPixeles]);

  function irA(indiceDestino: number) {
    if (animacion || indiceDestino < 0 || indiceDestino >= pliegos.length) return;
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
      easing: "cubic-bezier(0.645, 0.045, 0.355, 1)",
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

  function alPresionarTecla(evento: KeyboardEvent) {
    if (evento.key === "ArrowRight") {
      evento.preventDefault();
      avanzar();
    } else if (evento.key === "ArrowLeft") {
      evento.preventDefault();
      retroceder();
    }
  }

  function alApoyar(evento: PointerEvent) {
    inicioDeslizar.current = { x: evento.clientX, y: evento.clientY };
  }

  function alSoltar(evento: PointerEvent) {
    const inicio = inicioDeslizar.current;
    inicioDeslizar.current = null;
    if (!inicio) return;
    const distanciaX = evento.clientX - inicio.x;
    const distanciaY = evento.clientY - inicio.y;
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

  return (
    <section aria-label={`Lector de ${titulo}`} className="flex flex-col items-center gap-4">
      <div
        ref={marco}
        tabIndex={0}
        aria-label="Páginas del número. Usá las flechas del teclado para pasar de hoja."
        onKeyDown={alPresionarTecla}
        onPointerDown={alApoyar}
        onPointerUp={alSoltar}
        onPointerCancel={() => (inicioDeslizar.current = null)}
        className="relative touch-pan-y select-none outline-offset-4 focus-visible:outline-2 focus-visible:outline-texto"
        style={{
          width: `min(100%, calc(80svh * ${proporcionLibro}))`,
          aspectRatio: proporcionLibro,
          perspective: "2500px",
        }}
      >
        {estado === "cargando" ? (
          <p className="flex h-full items-center justify-center bg-texto/5">Cargando el lector…</p>
        ) : (
          <>
            <div className="absolute inset-0 flex">
              {dosPaginas && <CaraPagina imagen={imagenDe(base.izquierda)} vacia={base.izquierda === null} clase="w-1/2" />}
              <CaraPagina
                imagen={imagenDe(base.derecha)}
                vacia={base.derecha === null}
                clase={anchoCara}
              />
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
          </>
        )}
      </div>

      <div className="flex w-full max-w-md items-center justify-between gap-2">
        <button
          type="button"
          onClick={retroceder}
          disabled={estado !== "listo" || indiceActual === 0}
          className="min-h-11 min-w-11 cursor-pointer rounded border border-texto/40 px-4 disabled:cursor-default disabled:opacity-40"
        >
          Anterior
        </button>
        <p aria-live="polite" className="flex-1 text-center text-sm">
          {estado === "listo" ? textoPosicion : ""}
        </p>
        <button
          type="button"
          onClick={avanzar}
          disabled={estado !== "listo" || indiceActual >= pliegos.length - 1}
          className="min-h-11 min-w-11 cursor-pointer rounded border border-texto/40 px-4 disabled:cursor-default disabled:opacity-40"
        >
          Siguiente
        </button>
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
        <canvas ref={lienzo} aria-hidden className="block h-full w-full" />
      ) : (
        <div className="h-full w-full bg-texto/10 motion-safe:animate-pulse" />
      )}
    </div>
  );
}
