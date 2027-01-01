import { randomUUID } from "node:crypto";
import { createViteServer } from "vitest/node";
import { CARPETA_POR_TIPO, type TipoArchivo } from "@/lib/archivos";
import { hostDelStoreDeBlob } from "@/lib/host-blob";
import { normalizarNombreBanda } from "@/lib/nombres-bandas";
import { comprobarBaseDePrueba } from "./entorno";

// Única puerta de los tests a la base. Comprueba el host en cada uso, antes
// de leer o escribir.

export const MARCA_TEST = "[TEST]";

// Las imágenes de prueba no existen: son las únicas que pueden dar 404.
export const IMAGEN_INEXISTENTE = "prueba-inexistente";

// Dirección inventada de nuestro Blob, distinta cada vez, en la carpeta que corresponde.
export function imagenInexistente(tipo: TipoArchivo) {
  const host = hostDelStoreDeBlob(process.env.BLOB_READ_WRITE_TOKEN);
  return `https://${host}/${CARPETA_POR_TIPO[tipo]}/${IMAGEN_INEXISTENTE}-${randomUUID()}.webp`;
}

type Db = typeof import("@/lib/db").db;

// Playwright no puede importar el cliente de Prisma (es un módulo ES): se carga
// con el cargador de Vitest, que queda abierto mientras se usa la base.
async function conectar() {
  const cargador = await createViteServer({
    configFile: "vitest.config.mts",
    logLevel: "error",
    server: { middlewareMode: true, ws: false, watch: null },
  });
  const { db } = (await cargador.ssrLoadModule("/src/lib/db.ts")) as { db: Db };
  return { db, cargador };
}

let conexion: ReturnType<typeof conectar> | undefined;

async function baseDePrueba() {
  comprobarBaseDePrueba();
  // Recién al usarla, porque el cliente toma la dirección al cargarse.
  conexion ??= conectar();
  return (await conexion).db;
}

type DatosRecital = { titulo: string; fecha: Date; lugar: string; ciudad: string; flyerUrl: string };

export async function crearRecitalDePrueba(datos: DatosRecital) {
  if (!datos.titulo.startsWith(MARCA_TEST)) throw new Error(`El título tiene que empezar con ${MARCA_TEST}`);
  const db = await baseDePrueba();
  if ((await db.recital.count({ where: { flyerUrl: datos.flyerUrl } })) > 0) {
    throw new Error("Otro recital ya usa ese flyer.");
  }
  return db.recital.create({ data: datos });
}

// Uno de cada sección con página de detalle, para probarlas con contenido.
export async function crearContenidoDePrueba() {
  const fecha = new Date("2026-12-01T00:00:00Z");
  const nombreBanda = `${MARCA_TEST} Banda de prueba`;
  const nombreIlustrador = `${MARCA_TEST} Ilustrador de prueba`;
  const descripcion = "Una descripción de prueba.\n\nCon dos párrafos, para ver cómo se acomoda el texto.";

  const banda = await (await baseDePrueba()).banda.create({
    data: {
      nombre: nombreBanda,
      nombreNormalizado: normalizarNombreBanda(nombreBanda),
      imagenUrl: imagenInexistente("banda"),
      pais: "Argentina",
      genero: "Heavy metal",
      descripcion,
      linkInstagram: "https://www.instagram.com/prueba/",
      linkSitioWeb: "https://example.com/",
    },
  });
  await (await baseDePrueba()).ilustrador.create({
    data: {
      nombre: nombreIlustrador,
      nombreNormalizado: normalizarNombreBanda(nombreIlustrador),
      imagenUrl: imagenInexistente("ilustrador"),
      pais: "Argentina",
      descripcion,
      linkInstagram: "https://www.instagram.com/prueba/",
    },
  });
  await (await baseDePrueba()).nota.create({
    data: {
      titulo: `${MARCA_TEST} Nota de prueba`,
      fecha,
      autor: "Persona de Prueba",
      texto: "Un párrafo con **negrita**.\n\n## Un subtítulo\n\nOtro párrafo.",
      paginasUrls: [imagenInexistente("nota"), imagenInexistente("nota")],
      bandaId: banda.id,
    },
  });
  // Con el nombre de la banda de arriba: la reseña enlaza a su página.
  await (await baseDePrueba()).resena.create({
    data: {
      banda: nombreBanda,
      disco: "Disco de prueba",
      anio: 1990,
      pais: "Argentina",
      imagenUrl: imagenInexistente("resena"),
    },
  });
  await (await baseDePrueba()).noticia.create({
    data: {
      titulo: `${MARCA_TEST} Noticia de prueba`,
      fecha,
      texto: "Un texto corto de prueba.",
      link: "https://example.com/",
      imagenUrl: imagenInexistente("noticia"),
    },
  });
}

export async function buscarRecital(id: string) {
  return (await baseDePrueba()).recital.findUnique({ where: { id } });
}

export async function buscarMensajes(nombre: string) {
  return (await baseDePrueba()).mensaje.findMany({ where: { nombre } });
}

// Las formas en que el servidor puede ver a esta máquina (ver obtenerIp).
const VISITANTE_LOCAL = ["127.0.0.1", "::ffff:127.0.0.1", "0:0:0:0"];

export async function limpiarContadoresLocales() {
  const claves = VISITANTE_LOCAL.flatMap((ip) => [ip, `contacto:${ip}`]);
  await (await baseDePrueba()).intentoLogin.deleteMany({ where: { ip: { in: claves } } });
}

// Borra solo lo marcado con [TEST] y los contadores del visitante local.
export async function limpiarBase() {
  const empiezaConMarca = { startsWith: MARCA_TEST };
  await (await baseDePrueba()).recital.deleteMany({ where: { titulo: empiezaConMarca } });
  await (await baseDePrueba()).mensaje.deleteMany({ where: { nombre: empiezaConMarca } });
  await (await baseDePrueba()).noticia.deleteMany({ where: { titulo: empiezaConMarca } });
  await (await baseDePrueba()).resena.deleteMany({ where: { banda: empiezaConMarca } });
  await (await baseDePrueba()).nota.deleteMany({ where: { titulo: empiezaConMarca } });
  await (await baseDePrueba()).banda.deleteMany({ where: { nombre: empiezaConMarca } });
  await (await baseDePrueba()).ilustrador.deleteMany({ where: { nombre: empiezaConMarca } });
  await limpiarContadoresLocales();
}

export async function cerrarConexion() {
  if (!conexion) return;
  const { db, cargador } = await conexion;
  await db.$disconnect();
  await cargador.close();
}
