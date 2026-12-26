// Configuración de la parte pública. Todo lo que se cambia seguido está acá.

import type { NombreIcono } from "@/components/publico/iconos-menu";

export const NOMBRE_SITIO = "Subterráneo Nocturno";

// Textos marcados como provisorios en la página hasta tener los definitivos.
// Al reemplazar uno, sacá también su <TextoProvisorio> donde se muestra.
export const LEMA = "Fanzine de rock";

// Links externos. Si uno queda vacío, su botón no aparece.
export const LINKS_EXTERNOS = {
  instagram: "",
  archivoCompletoDrive: "",
};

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
  { href: "/sobre", texto: "Sobre el zine", icono: "sobre" },
  { href: "/contacto", texto: "Contacto", icono: "contacto" },
];

// Una ruta está activa si es la misma o una subpágina (por ejemplo,
// /numeros/<id> dentro de Ediciones). Inicio solo cuando es exactamente "/".
export function esRutaActiva(rutaActual: string, href: string) {
  if (href === "/") return rutaActual === "/";
  return rutaActual === href || rutaActual.startsWith(`${href}/`);
}
