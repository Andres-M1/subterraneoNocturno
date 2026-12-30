import type { StaticImageData } from "next/image";
import tunelRojo from "../../public/fondo-1-rojo.webp";
import tunelTurquesa from "../../public/fondo-1.webp";
import logoRojo from "../../public/logo-rojo.png";
import logoTurquesa from "../../public/logo-turquesa.png";
import type { Tema } from "./validaciones";

// Imágenes que cambian con el tema. Solo se descarga la que se muestra.
// El fondo tenue de todo el sitio se elige en globals.css (.fondo-gastado).
export const LOGO_POR_TEMA: Record<Tema, StaticImageData> = {
  turquesa: logoTurquesa,
  rojo: logoRojo,
};

export const TUNEL_POR_TEMA: Record<Tema, StaticImageData> = {
  turquesa: tunelTurquesa,
  rojo: tunelRojo,
};
