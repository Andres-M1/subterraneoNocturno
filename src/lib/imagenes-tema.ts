import type { StaticImageData } from "next/image";
import tunelNaranja from "../../public/fondo-1-naranja.webp";
import tunelRojo from "../../public/fondo-1-rojo.webp";
import tunelTurquesa from "../../public/fondo-1.webp";
import icoNaranja from "../../public/icono-naranja.ico";
import iconoNaranja from "../../public/icono-naranja.png";
import icoRojo from "../../public/icono-rojo.ico";
import iconoRojo from "../../public/icono-rojo.png";
import icoTurquesa from "../../public/icono-turquesa.ico";
import iconoTurquesa from "../../public/icono-turquesa.png";
import logoNaranja from "../../public/logo-naranja.png";
import logoRojo from "../../public/logo-rojo.png";
import logoTurquesa from "../../public/logo-turquesa.png";
import type { Tema } from "./validaciones";

// Imágenes que cambian con el tema. Solo se descarga la que se muestra.
// El fondo tenue de todo el sitio se elige en globals.css (.fondo-gastado).
export const LOGO_POR_TEMA: Record<Tema, StaticImageData> = {
  turquesa: logoTurquesa,
  rojo: logoRojo,
  naranja: logoNaranja,
};

export const TUNEL_POR_TEMA: Record<Tema, StaticImageData> = {
  turquesa: tunelTurquesa,
  rojo: tunelRojo,
  naranja: tunelNaranja,
};

// Ícono de la pestaña: "ico" trae los tamaños chicos (16, 32 y 48 px) y "png",
// el de 192. Al importarlos, su dirección cambia si cambia el archivo: el
// navegador no se queda con uno viejo.
export const ICONO_POR_TEMA: Record<Tema, { ico: StaticImageData; png: StaticImageData }> = {
  turquesa: { ico: icoTurquesa, png: iconoTurquesa },
  rojo: { ico: icoRojo, png: iconoRojo },
  naranja: { ico: icoNaranja, png: iconoNaranja },
};
