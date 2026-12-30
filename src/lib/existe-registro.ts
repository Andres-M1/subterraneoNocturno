import { db } from "./db";
import { esquemaIdNumero } from "./validaciones";

// Una consulta mínima por cada sección con páginas de detalle (/bandas/<id>…).
const BUSCAR_POR_SECCION = new Map<string, (id: string) => Promise<{ id: string } | null>>([
  ["numeros", (id) => db.numero.findUnique({ where: { id }, select: { id: true } })],
  ["noticias", (id) => db.noticia.findUnique({ where: { id }, select: { id: true } })],
  ["bandas", (id) => db.banda.findUnique({ where: { id }, select: { id: true } })],
  ["resenas", (id) => db.resena.findUnique({ where: { id }, select: { id: true } })],
  ["ilustradores", (id) => db.ilustrador.findUnique({ where: { id }, select: { id: true } })],
  ["notas", (id) => db.nota.findUnique({ where: { id }, select: { id: true } })],
]);

// Dice si la ruta es la página de detalle de un registro que no existe.
// Si la base falla, responde que no: la visita sigue su camino normal.
export async function esRegistroInexistente(ruta: string): Promise<boolean> {
  const [, seccion, idRecibido, ...resto] = ruta.split("/");
  const buscar = BUSCAR_POR_SECCION.get(seccion);
  if (!buscar || !idRecibido || resto.length > 0) return false;

  const id = esquemaIdNumero.safeParse(idRecibido);
  if (!id.success) return true;

  try {
    return (await buscar(id.data)) === null;
  } catch (error) {
    console.error("Error al verificar si existe el registro:", error);
    return false;
  }
}
