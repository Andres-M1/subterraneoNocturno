// Reglas de `npm run respaldo` que se prueban sin base ni internet
// (tests/reglas/respaldo.test.ts). El comando está en respaldo.mjs.
import { chmodSync, existsSync, mkdirSync, renameSync } from "node:fs";
import { join } from "node:path";
import sharp from "sharp";

// La conexión directa o la del pooler, siempre de la base REAL.
const HOST_BASE_REAL = /^ep-falling-sun-blljfyyk(-pooler)?\.[a-z0-9.-]+\.neon\.tech$/;

// Blob de la web publicada. Es público: aparece en la dirección de cada imagen.
export const HOST_BLOB_WEB = "kzumdgwpg68nlbgm.public.blob.vercel-storage.com";

export const MARCA_INCOMPLETA = "_INCOMPLETA";

// La de migraciones no lleva contenido: de ella se anota solo la última aplicada.
const TABLAS_EXCLUIDAS = ["IntentoLogin", "_prisma_migrations"];

const COLUMNA_DE_IMAGEN = /Urls?$/;
const FORMATOS_DE_IMAGEN = ["jpeg", "png", "webp"];
const INTENTOS_DE_DESCARGA = 3;
const ESPERA_MAXIMA_MS = 60_000;

// Sus mensajes los escribimos nosotros: son los únicos que se muestran enteros.
export class ErrorRespaldo extends Error {}

// El mensaje original de otros errores puede incluir direcciones o datos:
// de esos se muestra, como mucho, el código (por ejemplo, ENOTFOUND).
export function textoDeError(error) {
  if (error instanceof ErrorRespaldo) return error.message;
  const codigo = error?.code ?? error?.cause?.code;
  const esCodigo = typeof codigo === "string" && /^[A-Z0-9_]{3,40}$/.test(codigo);
  return `error inesperado${esCodigo ? ` (código ${codigo})` : ""}`;
}

// Datos de conexión sueltos, sin los parámetros de la dirección: un "?host="
// podría llevarla a otro lado.
export function elegirConexion(variables) {
  const direccion =
    variables.SUBTERRANEO_DB_DATABASE_URL_UNPOOLED || variables.SUBTERRANEO_DB_DATABASE_URL;
  if (!direccion) {
    throw new ErrorRespaldo(
      "En .env.produccion falta SUBTERRANEO_DB_DATABASE_URL_UNPOOLED o SUBTERRANEO_DB_DATABASE_URL.",
    );
  }
  let datos;
  try {
    const url = new URL(direccion);
    datos = {
      protocolo: url.protocol,
      host: url.hostname,
      port: Number(url.port || 5432),
      user: decodeURIComponent(url.username),
      password: decodeURIComponent(url.password),
      database: decodeURIComponent(url.pathname.slice(1)),
    };
  } catch {
    throw new ErrorRespaldo("La dirección de la base en .env.produccion no es válida.");
  }
  const { protocolo, ...conexion } = datos;
  if (!["postgres:", "postgresql:"].includes(protocolo) || !HOST_BASE_REAL.test(conexion.host)) {
    throw new ErrorRespaldo("La dirección de .env.produccion no es la de la base real (ep-falling-sun-blljfyyk).");
  }
  if (!conexion.user || !conexion.password || !conexion.database) {
    throw new ErrorRespaldo("A la dirección de la base en .env.produccion le faltan datos.");
  }
  return { ...conexion, ssl: { rejectUnauthorized: true } };
}

export function tablasDelSchema(schemaPrisma) {
  return [...schemaPrisma.matchAll(/^model\s+(\w+)\s*\{/gm)].map(([, nombre]) => nombre);
}

// Se guarda todo lo que haya en la base, también lo que el schema no conozca.
export function elegirTablas(tablasDeLaBase, tablasEsperadas) {
  const sinExcluidas = (tablas) => tablas.filter((tabla) => !TABLAS_EXCLUIDAS.includes(tabla));
  return {
    tablas: sinExcluidas(tablasDeLaBase),
    faltantes: sinExcluidas(tablasEsperadas).filter((tabla) => !tablasDeLaBase.includes(tabla)),
  };
}

// Una fila por línea, con el texto tal como lo arma Postgres. Dentro de un
// valor los saltos de línea ya vienen escapados: uno suelto es solo un espacio.
export function textoDeFilas(filas) {
  return filas.map((fila) => `${fila.replace(/[\r\n]+/g, " ")}\n`).join("");
}

export function leerFilas(texto) {
  return texto.split("\n").filter(Boolean);
}

// `tablas`: [{ tabla, filas }]. Las filas se interpretan solo para buscar
// direcciones; lo que se guarda es el texto original.
export function buscarImagenes(tablas, hostBlob = HOST_BLOB_WEB) {
  const imagenes = new Map(); // dirección → dónde se usa
  const externas = new Set();
  const fueraDeLugar = new Set();

  for (const { tabla, filas } of tablas) {
    for (const fila of filas) {
      for (const [columna, valor] of Object.entries(JSON.parse(fila))) {
        const lugar = `${tabla}.${columna}`;
        for (const texto of [valor].flat(Infinity)) {
          if (typeof texto !== "string" || !texto) continue;
          const esDeNuestroBlob = URL.canParse(texto) && new URL(texto).hostname === hostBlob;
          if (!COLUMNA_DE_IMAGEN.test(columna)) {
            if (esDeNuestroBlob) fueraDeLugar.add(lugar);
          } else if (!esDeNuestroBlob) {
            externas.add(lugar);
          } else {
            imagenes.set(texto, (imagenes.get(texto) ?? new Set()).add(lugar));
          }
        }
      }
    }
  }

  const avisos = [
    ...[...externas].map((lugar) => `${lugar} tiene un link que no es de nuestro Blob: no se descargó.`),
    ...[...fueraDeLugar].map(
      (lugar) => `${lugar} tiene una dirección de nuestro Blob, pero no es una columna de imágenes: no se descargó.`,
    ),
  ];
  return { imagenes, avisos };
}

// Misma carpeta y nombre que en Blob. Solo letras, números, "_", "-" y puntos
// que no estén al comienzo: así nunca se escribe fuera de la carpeta.
export function archivoDeImagen(direccion) {
  const url = new URL(direccion);
  const esSimple = url.protocol === "https:" && !url.port && !url.username && !url.search && !url.hash;
  if (!esSimple || !/^(\/[\w-][\w.-]*)+$/.test(url.pathname)) {
    throw new ErrorRespaldo("la dirección tiene un formato inesperado");
  }
  return `imagenes${url.pathname}`;
}

const esperar = (ms) => new Promise((seguir) => setTimeout(seguir, ms));

export async function descargarImagen(direccion, { pedir = fetch, pausaMs = 1000 } = {}) {
  for (let intento = 1; ; intento++) {
    try {
      const respuesta = await pedir(direccion, {
        headers: { "Accept-Encoding": "identity" },
        redirect: "error",
        signal: AbortSignal.timeout(ESPERA_MAXIMA_MS),
      });
      if (!respuesta.ok) {
        const error = new ErrorRespaldo(`no se pudo descargar (HTTP ${respuesta.status})`);
        // Un 404 no cambia por insistir.
        error.definitivo = respuesta.status < 500 && respuesta.status !== 429;
        throw error;
      }
      const contenido = Buffer.from(await respuesta.arrayBuffer());
      const tamanoAnunciado = respuesta.headers.get("content-length");
      if (tamanoAnunciado !== null && Number(tamanoAnunciado) !== contenido.length) {
        throw new ErrorRespaldo("llegó incompleta");
      }
      return contenido;
    } catch (error) {
      if (error.definitivo || intento === INTENTOS_DE_DESCARGA) {
        throw error instanceof ErrorRespaldo ? error : new ErrorRespaldo("no se pudo descargar (falló la conexión)");
      }
      await esperar(pausaMs * intento);
    }
  }
}

// La abre entera: una imagen cortada o dañada falla. Devuelve el formato real.
export async function comprobarImagen(contenido) {
  let formato;
  try {
    const imagen = sharp(contenido, { failOn: "error" });
    formato = (await imagen.metadata()).format;
    await imagen.stats();
  } catch {
    throw new ErrorRespaldo("está dañada o no es una imagen");
  }
  if (!FORMATOS_DE_IMAGEN.includes(formato)) throw new ErrorRespaldo("no es JPG, PNG ni WebP");
  return formato;
}

// "2027-01-02_15-30-00", en la hora de esta computadora.
export function nombreDeCarpeta(fecha) {
  const dos = (numero) => String(numero).padStart(2, "0");
  const dia = [fecha.getFullYear(), dos(fecha.getMonth() + 1), dos(fecha.getDate())].join("-");
  return `${dia}_${[fecha.getHours(), fecha.getMinutes(), fecha.getSeconds()].map(dos).join("-")}`;
}

// Nace marcada como INCOMPLETA: si algo se corta, la marca ya está puesta.
export function crearCarpeta(carpetaBase, fecha) {
  mkdirSync(carpetaBase, { recursive: true, mode: 0o700 });
  chmodSync(carpetaBase, 0o700);
  const definitiva = join(carpetaBase, nombreDeCarpeta(fecha));
  const provisoria = definitiva + MARCA_INCOMPLETA;
  if (existsSync(definitiva) || existsSync(provisoria)) {
    throw new ErrorRespaldo("Ya existe un respaldo con esta fecha y hora. Esperá un segundo y probá de nuevo.");
  }
  mkdirSync(provisoria, { mode: 0o700 });
  return provisoria;
}

export function quitarMarca(provisoria) {
  const definitiva = provisoria.slice(0, -MARCA_INCOMPLETA.length);
  if (existsSync(definitiva)) throw new ErrorRespaldo("Ya existe un respaldo con ese nombre: no se pisa.");
  renameSync(provisoria, definitiva);
  return definitiva;
}

export function textoDePeso(bytes) {
  const megabytes = bytes / (1024 * 1024);
  return megabytes < 1 ? `${Math.ceil(bytes / 1024)} KB` : `${megabytes.toFixed(1).replace(".", ",")} MB`;
}
