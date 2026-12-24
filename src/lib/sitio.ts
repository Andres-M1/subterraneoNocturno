// Configuración de la parte pública. Todo lo que se cambia seguido está acá.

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
// línea acá con la ruta de una página que ya exista.
export const MENU_PRINCIPAL = [
  { href: "/", texto: "Inicio" },
  { href: "/numeros", texto: "Ediciones" },
  { href: "/sobre", texto: "Sobre el zine" },
  { href: "/contacto", texto: "Contacto" },
] as const;

// Una ruta está activa si es la misma o una subpágina (por ejemplo,
// /numeros/<id> dentro de Ediciones). Inicio solo cuando es exactamente "/".
export function esRutaActiva(rutaActual: string, href: string) {
  if (href === "/") return rutaActual === "/";
  return rutaActual === href || rutaActual.startsWith(`${href}/`);
}
