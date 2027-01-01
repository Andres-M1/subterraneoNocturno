import { randomBytes } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import { connect } from "node:net";
import { parseEnv } from "node:util";
import { hashSync } from "bcryptjs";

// Variables de entorno de los tests del navegador. El build y el servidor
// arrancan solo con estas: la base de prueba y credenciales inventadas.
// Ningún error de acá muestra el valor de una variable.

type Variables = Record<string, string | undefined>;

export const DIRECCION_SITIO = "http://localhost:3100";

const PUERTO_CERRADO = 9;
const API_BLOB_CERRADA = `http://127.0.0.1:${PUERTO_CERRADO}`;
const MARCA_FALSO = "falsoParaTests";
// Los archivos que Next lee solo al hacer el build y al abrir el servidor.
const ARCHIVOS_ENV = [".env", ".env.local", ".env.production", ".env.production.local"];

// La conexión con pooler o la directa, siempre de la base de PRUEBA.
const HOST_BASE_DE_PRUEBA = /^ep-wild-dream-blys8w0l(-pooler)?\.[a-z0-9.-]+\.neon\.tech$/;

// Id del store de Blob de la web publicada (es público): los tests nunca lo usan.
const STORE_DE_LA_WEB = "kzumdgwpg68nlbgm";

export function comprobarBaseDePrueba(variables: Variables = process.env) {
  let url: URL;
  try {
    url = new URL(variables.SUBTERRANEO_DB_DATABASE_URL ?? "");
  } catch {
    throw new Error("Tests frenados: falta SUBTERRANEO_DB_DATABASE_URL o no es una dirección válida.");
  }
  // "?host=" le haría usar a la conexión un host distinto del que se ve.
  if (!HOST_BASE_DE_PRUEBA.test(url.hostname) || url.searchParams.has("host")) {
    throw new Error("Tests frenados: SUBTERRANEO_DB_DATABASE_URL no es la base de PRUEBA (ep-wild-dream-blys8w0l).");
  }
}

export function leerVariablesReales(): Variables {
  const existentes = ARCHIVOS_ENV.filter((archivo) => existsSync(archivo));
  return Object.assign({}, ...existentes.map((archivo) => parseEnv(readFileSync(archivo, "utf8"))));
}

const idDelStore = (token: string | undefined) => token?.split("_")[3];

// Credenciales nuevas para cada corrida. "clave" es la contraseña del admin de prueba.
export function crearEntorno(reales: Variables) {
  const enBase64 = (datos: object) => Buffer.from(JSON.stringify(datos)).toString("base64url");
  const clave = randomBytes(18).toString("base64url");
  const enUnDia = Math.floor(Date.now() / 1000) + 24 * 60 * 60;

  const variables: Variables = {
    // Todo lo que Next leería de los archivos queda vacío, salvo lo de abajo:
    // así ningún secreto real llega al servidor.
    ...Object.fromEntries(Object.keys(reales).map((nombre) => [nombre, ""])),
    SUBTERRANEO_DB_DATABASE_URL: reales.SUBTERRANEO_DB_DATABASE_URL,
    ADMIN_USER: `admin-${randomBytes(4).toString("hex")}`,
    ADMIN_PASSWORD_HASH: Buffer.from(hashSync(clave, 10)).toString("base64"),
    SESSION_SECRET: randomBytes(32).toString("hex"),
    // Mismo store que el de .env.local (el de prueba), para ver las imágenes, con un secreto inventado.
    BLOB_READ_WRITE_TOKEN: `vercel_blob_rw_${idDelStore(reales.BLOB_READ_WRITE_TOKEN)}_${MARCA_FALSO}${randomBytes(12).toString("hex")}`,
    // La librería de Blob prefiere OIDC + BLOB_STORE_ID antes que el token:
    // sin store no los usa, y con un OIDC inventado y vigente no pide otro.
    BLOB_STORE_ID: "",
    VERCEL_OIDC_TOKEN: `${enBase64({ alg: "none" })}.${enBase64({ exp: enUnDia })}.${MARCA_FALSO}`,
    VERCEL_OIDC_TOKEN_FILE: "",
    // Por si todo lo anterior fallara: los pedidos a Blob no salen de esta máquina.
    VERCEL_BLOB_API_URL: API_BLOB_CERRADA,
    NEXT_PUBLIC_VERCEL_BLOB_API_URL: "",
    VERCEL_BLOB_RETRIES: "0",
  };
  return { variables, clave };
}

// Corta si falta alguna protección. Se llama antes del build y antes de abrir el servidor.
export function comprobarProtecciones(variables: Variables, reales: Variables) {
  comprobarBaseDePrueba(variables);

  const token = variables.BLOB_READ_WRITE_TOKEN;
  const protecciones: [string, boolean][] = [
    [
      "BLOB_READ_WRITE_TOKEN falso",
      Boolean(token?.split("_")[4]?.startsWith(MARCA_FALSO)) && token !== reales.BLOB_READ_WRITE_TOKEN,
    ],
    [
      "mismo store de Blob que el de .env.local",
      Boolean(idDelStore(token)) && idDelStore(token) === idDelStore(reales.BLOB_READ_WRITE_TOKEN),
    ],
    ["store de Blob distinto del de la web", idDelStore(token)?.toLowerCase() !== STORE_DE_LA_WEB],
    ["BLOB_STORE_ID vacío", variables.BLOB_STORE_ID === ""],
    ["VERCEL_OIDC_TOKEN inventado", Boolean(variables.VERCEL_OIDC_TOKEN?.endsWith(`.${MARCA_FALSO}`))],
    ["VERCEL_OIDC_TOKEN_FILE vacío", variables.VERCEL_OIDC_TOKEN_FILE === ""],
    [
      "API de Blob a un puerto cerrado",
      variables.VERCEL_BLOB_API_URL === API_BLOB_CERRADA && variables.NEXT_PUBLIC_VERCEL_BLOB_API_URL === "",
    ],
    ...["ADMIN_USER", "ADMIN_PASSWORD_HASH", "SESSION_SECRET"].map((nombre): [string, boolean] => [
      `${nombre} propio de los tests`,
      Boolean(variables[nombre]) && variables[nombre] !== reales[nombre],
    ]),
  ];
  const faltantes = protecciones.filter(([, cumple]) => !cumple).map(([nombre]) => nombre);
  if (faltantes.length > 0) throw new Error(`Tests frenados: falta una protección (${faltantes.join("; ")}).`);
}

function hayAlguienEn(host: string, puerto: number) {
  return new Promise<boolean>((responder) => {
    const conexion = connect({ host, port: puerto });
    conexion.setTimeout(2000, () => conexion.destroy(new Error("sin respuesta")));
    conexion.once("connect", () => {
      conexion.destroy();
      responder(true);
    });
    conexion.once("error", () => responder(false));
  });
}

export async function comprobarPuertos() {
  if (await hayAlguienEn("127.0.0.1", PUERTO_CERRADO)) {
    throw new Error(`Tests frenados: el puerto ${PUERTO_CERRADO} de esta máquina tiene que estar cerrado.`);
  }
  if (await hayAlguienEn("localhost", 3100)) {
    throw new Error("Tests frenados: el puerto 3100 está ocupado. Cerrá lo que lo esté usando y probá de nuevo.");
  }
}
