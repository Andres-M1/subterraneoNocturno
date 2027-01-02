// Copia de la web publicada en esta computadora: los datos de la base REAL
// (solo lectura) y las imágenes de Blob (por su dirección pública, sin token).
// Queda en ~/respaldos/subterraneo-nocturno/, fuera del proyecto, porque
// incluye los mensajes de Contacto. Nunca borra ni pisa un respaldo anterior.
//
// Usa pg y no Prisma: así incluye también las tablas que el schema no conozca.
import { createHash } from "node:crypto";
import { mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { parseEnv } from "node:util";
import pg from "pg";
import {
  archivoDeImagen,
  buscarImagenes,
  comprobarImagen,
  crearCarpeta,
  descargarImagen,
  elegirConexion,
  elegirTablas,
  ErrorRespaldo,
  HOST_BLOB_WEB,
  leerFilas,
  quitarMarca,
  tablasDelSchema,
  textoDeError,
  textoDeFilas,
  textoDePeso,
} from "./respaldo-reglas.mjs";

const PROYECTO = join(dirname(fileURLToPath(import.meta.url)), "..");
const CARPETA_BASE = join(homedir(), "respaldos", "subterraneo-nocturno");
const DESCARGAS_A_LA_VEZ = 4;

// Nunca pisa un archivo: si ya existe, falla.
function guardar(carpeta, archivo, contenido) {
  const ruta = join(carpeta, archivo);
  mkdirSync(dirname(ruta), { recursive: true, mode: 0o700 });
  writeFileSync(ruta, contenido, { flag: "wx", mode: 0o600 });
}

const guardarJson = (carpeta, archivo, datos) =>
  guardar(carpeta, archivo, `${JSON.stringify(datos, null, 2)}\n`);

// Todo en una única transacción de solo lectura: una foto de la base en un momento.
export async function leerBase(cliente, tablasEsperadas) {
  await cliente.query("BEGIN TRANSACTION ISOLATION LEVEL REPEATABLE READ, READ ONLY");
  try {
    const modo = await cliente.query("SELECT current_setting('transaction_read_only') AS solo_lectura");
    if (modo.rows[0]?.solo_lectura !== "on") {
      throw new ErrorRespaldo("La base no aceptó el modo de solo lectura: no se leyó nada.");
    }

    const columnas = await cliente.query(`
      SELECT c.relname AS tabla, a.attname AS columna,
             format_type(a.atttypid, a.atttypmod) AS tipo, a.attnotnull AS obligatoria
      FROM pg_class c
      JOIN pg_namespace n ON n.oid = c.relnamespace
      LEFT JOIN pg_attribute a ON a.attrelid = c.oid AND a.attnum > 0 AND NOT a.attisdropped
      WHERE n.nspname = 'public' AND c.relkind IN ('r', 'p') AND NOT c.relispartition
      ORDER BY c.relname, a.attnum`);
    const tablasDeLaBase = [...new Set(columnas.rows.map(({ tabla }) => tabla))];
    const { tablas: elegidas, faltantes } = elegirTablas(tablasDeLaBase, tablasEsperadas);

    const migracion = await cliente.query(`
      SELECT migration_name AS nombre FROM public._prisma_migrations
      WHERE finished_at IS NOT NULL AND rolled_back_at IS NULL
      ORDER BY finished_at DESC, migration_name DESC LIMIT 1`);

    const tablas = [];
    for (const tabla of elegidas) {
      // El nombre sale de la propia base y va escapado.
      const origen = `public.${pg.escapeIdentifier(tabla)}`;
      const conteo = await cliente.query(`SELECT count(*)::int AS cantidad FROM ${origen}`);
      const filas = await cliente.query(`SELECT row_to_json(t)::text AS fila FROM ${origen} AS t`);
      tablas.push({
        tabla,
        cantidad: conteo.rows[0].cantidad,
        filas: filas.rows.map(({ fila }) => fila),
        columnas: columnas.rows
          .filter((columna) => columna.tabla === tabla)
          .map(({ columna, tipo, obligatoria }) => ({ columna, tipo, obligatoria })),
      });
    }
    return { tablas, faltantes, ultimaMigracion: migracion.rows[0]?.nombre ?? null };
  } finally {
    // No hay nada que confirmar. Si la conexión se cortó, tampoco qué deshacer.
    await cliente.query("ROLLBACK").catch(() => {});
  }
}

async function guardarImagen(carpeta, direccion, opciones) {
  const archivo = archivoDeImagen(direccion);
  guardar(carpeta, archivo, await descargarImagen(direccion, opciones));
  // Se comprueba lo que quedó en el disco, no lo que llegó.
  const guardada = readFileSync(join(carpeta, archivo));
  const formato = await comprobarImagen(guardada);
  return {
    direccion,
    archivo,
    formato,
    bytes: guardada.length,
    sha256: createHash("sha256").update(guardada).digest("hex"),
  };
}

// Las que fallan no frenan a las demás: se juntan todos los problemas.
async function guardarImagenes(carpeta, imagenes, opciones) {
  const indice = [];
  const errores = [];
  const pendientes = imagenes.entries();
  const descargarPendientes = async () => {
    for (const [direccion, lugares] of pendientes) {
      try {
        indice.push(await guardarImagen(carpeta, direccion, opciones));
      } catch (error) {
        const nombre = new URL(direccion).pathname;
        errores.push(`Imagen ${nombre} (${[...lugares].join(", ")}): ${textoDeError(error)}.`);
      }
    }
  };
  await Promise.all(Array.from({ length: DESCARGAS_A_LA_VEZ }, descargarPendientes));
  indice.sort((una, otra) => una.archivo.localeCompare(otra.archivo));
  return { indice, errores };
}

const pesoDeCarpeta = (carpeta) =>
  readdirSync(carpeta, { recursive: true })
    .map((archivo) => statSync(join(carpeta, archivo)))
    .reduce((total, datos) => total + (datos.isFile() ? datos.size : 0), 0);

// `cliente` es una conexión de pg sin abrir. Devuelve el resultado, sin mostrarlo.
export async function hacerRespaldo({
  cliente,
  carpeta,
  tablasEsperadas,
  hostBlob = HOST_BLOB_WEB,
  opcionesDescarga = {},
  fecha = new Date(),
}) {
  let base;
  try {
    await cliente.connect();
    base = await leerBase(cliente, tablasEsperadas);
  } catch (error) {
    if (error instanceof ErrorRespaldo) throw error;
    throw new ErrorRespaldo(`No se pudo leer la base: ${textoDeError(error)}.`);
  } finally {
    await cliente.end().catch(() => {});
  }

  const errores = base.faltantes.map((tabla) => `La tabla ${tabla} está en el schema pero no en la base.`);
  if (!base.ultimaMigracion) errores.push("No se encontró la última migración aplicada.");

  for (const { tabla, filas, cantidad } of base.tablas) {
    const archivo = `datos/${tabla}.jsonl`;
    if (!/^\w+$/.test(tabla)) {
      errores.push("Hay una tabla con un nombre que no se puede usar como archivo: no se guardó.");
      continue;
    }
    const texto = textoDeFilas(filas);
    guardar(carpeta, archivo, texto);
    const guardado = readFileSync(join(carpeta, archivo), "utf8");
    const guardadas = leerFilas(guardado).length;
    if (guardadas !== cantidad) {
      errores.push(`${tabla}: la base tiene ${cantidad} registros y se guardaron ${guardadas}.`);
    } else if (guardado !== texto) {
      errores.push(`${tabla}: el archivo guardado no coincide con lo leído.`);
    }
  }

  const { imagenes, avisos } = buscarImagenes(base.tablas, hostBlob);
  const descargas = await guardarImagenes(carpeta, imagenes, opcionesDescarga);
  errores.push(...descargas.errores);

  const registros = Object.fromEntries(base.tablas.map(({ tabla, cantidad }) => [tabla, cantidad]));
  guardarJson(carpeta, "imagenes.json", descargas.indice);
  guardarJson(carpeta, "respaldo.json", {
    fecha: fecha.toISOString(),
    ultimaMigracion: base.ultimaMigracion,
    tablas: base.tablas.map(({ tabla, cantidad, columnas }) => ({ tabla, registros: cantidad, columnas })),
    imagenes: { usadas: imagenes.size, guardadas: descargas.indice.length },
    avisos,
    errores,
  });

  return {
    registros,
    imagenesUsadas: imagenes.size,
    imagenesGuardadas: descargas.indice.length,
    bytes: pesoDeCarpeta(carpeta),
    ultimaMigracion: base.ultimaMigracion,
    avisos,
    errores,
    // La marca se saca al final, con todo comprobado.
    carpeta: errores.length === 0 ? quitarMarca(carpeta) : carpeta,
  };
}

export function textoDeResumen(resultado) {
  const { registros, avisos, errores } = resultado;
  const total = Object.values(registros).reduce((suma, cantidad) => suma + cantidad, 0);
  const lista = (titulo, lineas) => (lineas.length ? ["", titulo, ...lineas.map((linea) => `  - ${linea}`)] : []);
  return [
    "",
    errores.length === 0 ? "Respaldo completo y comprobado." : "RESPALDO INCOMPLETO: no lo uses como copia.",
    "",
    `Registros: ${total}`,
    ...Object.entries(registros).map(([tabla, cantidad]) => `  ${tabla}: ${cantidad}`),
    `Imágenes: ${resultado.imagenesGuardadas} de ${resultado.imagenesUsadas}`,
    `Peso: ${textoDePeso(resultado.bytes)}`,
    `Última migración: ${resultado.ultimaMigracion ?? "no se encontró"}`,
    `Carpeta: ${resultado.carpeta}`,
    ...lista("Avisos (no afectan al respaldo):", avisos),
    ...lista("Problemas:", errores),
  ].join("\n");
}

function leerDireccionReal() {
  let contenido;
  try {
    contenido = readFileSync(join(PROYECTO, ".env.produccion"), "utf8");
  } catch {
    throw new ErrorRespaldo("No se pudo leer .env.produccion.");
  }
  return elegirConexion(parseEnv(contenido));
}

async function principal() {
  process.umask(0o077);
  let carpeta;
  try {
    const conexion = leerDireccionReal();
    const tablasEsperadas = tablasDelSchema(readFileSync(join(PROYECTO, "prisma", "schema.prisma"), "utf8"));
    const fecha = new Date();
    carpeta = crearCarpeta(CARPETA_BASE, fecha);

    const cliente = new pg.Client({ ...conexion, connectionTimeoutMillis: 30_000, query_timeout: 120_000 });
    // Un corte de la conexión llega también como evento: sin esto, Node
    // mostraría el error original. La consulta en curso falla igual.
    cliente.on("error", () => {});

    console.log("Copiando la web publicada (solo lectura). Puede tardar unos minutos...");
    const resultado = await hacerRespaldo({ cliente, carpeta, tablasEsperadas, fecha });
    console.log(textoDeResumen(resultado));
    if (resultado.errores.length > 0) process.exitCode = 1;
  } catch (error) {
    console.error(`\nNo se pudo hacer el respaldo. ${textoDeError(error)}`);
    if (carpeta) console.error(`La carpeta quedó marcada como INCOMPLETA: ${carpeta}`);
    process.exitCode = 1;
  }
}

// Solo al ejecutarlo, no al importarlo desde los tests.
if (process.argv[1] === fileURLToPath(import.meta.url)) await principal();
