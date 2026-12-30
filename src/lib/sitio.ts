// Configuración de la parte pública. Todo lo que se cambia seguido está acá.

import type { NombreIcono } from "@/components/publico/iconos-menu";

export const NOMBRE_SITIO = "Subterráneo Nocturno";

export const LEMA = "Fanzine de rock";

// Links externos. Si uno queda vacío, su botón no aparece.
export const LINKS_EXTERNOS = {
  instagram: "https://www.instagram.com/zine_subterraneonocturno/",
  archivoCompletoDrive: "",
};

// Muestra u oculta "Sobre el zine". Con false no aparecen su línea del menú ni
// su bloque del inicio, y /sobre da "no encontrado".
export const MOSTRAR_SOBRE_EL_ZINE: boolean = true;

// Menú principal. Para sumar una sección (por ejemplo, Bandas), agregá una
// línea acá con la ruta de una página que ya exista. El ícono es opcional:
// sin uno propio se usa "generico" (ver src/components/publico/iconos-menu.tsx).
export const MENU_PRINCIPAL: { href: string; texto: string; icono?: NombreIcono }[] = [
  { href: "/", texto: "Inicio", icono: "inicio" },
  { href: "/numeros", texto: "Ediciones", icono: "ediciones" },
  { href: "/agenda", texto: "Agenda", icono: "agenda" },
  { href: "/noticias", texto: "Noticias", icono: "noticias" },
  { href: "/bandas", texto: "Bandas", icono: "bandas" },
  { href: "/resenas", texto: "Reseñas", icono: "resenas" },
  { href: "/ilustradores", texto: "Arte Ilustrado", icono: "ilustradores" },
  ...(MOSTRAR_SOBRE_EL_ZINE
    ? [{ href: "/sobre", texto: "Sobre el zine", icono: "sobre" as const }]
    : []),
  { href: "/contacto", texto: "Contacto", icono: "contacto" },
];

// Una ruta está activa si es la misma o una subpágina (por ejemplo,
// /numeros/<id> dentro de Ediciones). Inicio solo cuando es exactamente "/".
export function esRutaActiva(rutaActual: string, href: string) {
  if (href === "/") return rutaActual === "/";
  return rutaActual === href || rutaActual.startsWith(`${href}/`);
}
