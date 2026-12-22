// Cálculos del zoom de pantalla completa. Funciones puras, sin React.

export type Zoom = { escala: number; x: number; y: number };
export type Tamano = { ancho: number; alto: number };
export type Punto = { x: number; y: number };

export const SIN_ZOOM: Zoom = { escala: 1, x: 0, y: 0 };
export const NIVELES_ZOOM = [1, 1.5, 2, 3, 4];
const ESCALA_MAXIMA = NIVELES_ZOOM[NIVELES_ZOOM.length - 1];

const acotar = (valor: number, minimo: number, maximo: number) =>
  Math.min(maximo, Math.max(minimo, valor));

// El contenido agrandado no puede alejarse tanto que deje ver el fondo
// del lado opuesto; si entra entero, queda centrado.
export function limitarZoom(zoom: Zoom, contenido: Tamano, area: Tamano): Zoom {
  const escala = acotar(zoom.escala, 1, ESCALA_MAXIMA);
  const maximoX = Math.max(0, (contenido.ancho * escala - area.ancho) / 2);
  const maximoY = Math.max(0, (contenido.alto * escala - area.alto) / 2);
  return {
    escala,
    x: acotar(zoom.x, -maximoX, maximoX),
    y: acotar(zoom.y, -maximoY, maximoY),
  };
}

// Siguiente nivel fijo hacia arriba o hacia abajo (para los botones + y −).
export function nivelSiguiente(escala: number, direccion: 1 | -1) {
  if (direccion === 1) {
    return NIVELES_ZOOM.find((nivel) => nivel > escala + 0.01) ?? ESCALA_MAXIMA;
  }
  return [...NIVELES_ZOOM].reverse().find((nivel) => nivel < escala - 0.01) ?? 1;
}

// Cambia la escala dejando quieto el punto indicado (relativo al centro),
// por ejemplo el punto medio entre los dos dedos.
export function zoomAlrededorDe(inicial: Zoom, escala: number, puntoInicial: Punto, punto: Punto): Zoom {
  const escalaAcotada = acotar(escala, 1, ESCALA_MAXIMA);
  // Qué punto del contenido estaba bajo los dedos al empezar.
  const contenidoX = (puntoInicial.x - inicial.x) / inicial.escala;
  const contenidoY = (puntoInicial.y - inicial.y) / inicial.escala;
  return {
    escala: escalaAcotada,
    x: punto.x - contenidoX * escalaAcotada,
    y: punto.y - contenidoY * escalaAcotada,
  };
}

export function distancia(a: Punto, b: Punto) {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

export function puntoMedio(a: Punto, b: Punto): Punto {
  return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
}
