import { type ChildProcess, spawn } from "node:child_process";
import { once } from "node:events";
import { mkdirSync, openSync } from "node:fs";
import { cerrarConexion, crearContenidoDePrueba, limpiarBase } from "./base";
import {
  comprobarProtecciones,
  comprobarPuertos,
  crearEntorno,
  DIRECCION_SITIO,
  leerVariablesReales,
} from "./entorno";

const NEXT = "node_modules/next/dist/bin/next";
const CARPETA = ".pruebas-web";
const ESPERA_MAXIMA_MS = 60_000;

async function esperarSitio(servidor: ChildProcess) {
  const limite = Date.now() + ESPERA_MAXIMA_MS;
  while (Date.now() < limite) {
    if (servidor.exitCode !== null) break;
    try {
      if ((await fetch(`${DIRECCION_SITIO}/admin/login`)).ok) return;
    } catch {
      // Todavía no abrió.
    }
    await new Promise((seguir) => setTimeout(seguir, 250));
  }
  throw new Error(`El sitio no abrió en ${DIRECCION_SITIO}. El detalle está en ${CARPETA}/servidor.log.`);
}

async function cerrar(proceso: ChildProcess) {
  if (proceso.exitCode !== null || proceso.signalCode !== null) return;
  const cerrado = once(proceso, "exit");
  proceso.kill();
  await cerrado;
}

// Corre una vez antes de todos los tests. Devuelve la limpieza final, que
// Playwright ejecuta también si algún test falla.
export default async function arrancar() {
  const reales = leerVariablesReales();
  const { variables, clave } = crearEntorno(reales);
  comprobarProtecciones(variables, reales);
  await comprobarPuertos();

  // Los tests usan la misma base y las credenciales inventadas.
  Object.assign(process.env, variables);
  // La contraseña va aparte: el servidor no la recibe, solo su hash.
  const entornoServidor = { ...process.env, NODE_ENV: "production" as const };
  process.env.PRUEBAS_CLAVE_ADMIN = clave;

  let servidor: ChildProcess | undefined;
  const terminar = async () => {
    try {
      if (servidor) await cerrar(servidor);
    } finally {
      await limpiarBase();
      await cerrarConexion();
    }
  };

  try {
    await limpiarBase();
    // Antes del build, para que las listas y el inicio también salgan con contenido.
    await crearContenidoDePrueba();

    comprobarProtecciones(entornoServidor, reales);
    const build = spawn(process.execPath, [NEXT, "build"], { env: entornoServidor, stdio: "inherit" });
    const [codigo] = await once(build, "exit");
    if (codigo !== 0) throw new Error("Falló el build de los tests.");

    comprobarProtecciones(entornoServidor, reales);
    mkdirSync(CARPETA, { recursive: true });
    const registro = openSync(`${CARPETA}/servidor.log`, "w");
    servidor = spawn(process.execPath, [NEXT, "start", "-p", "3100", "-H", "localhost"], {
      env: entornoServidor,
      stdio: ["ignore", registro, registro],
    });
    await esperarSitio(servidor);
  } catch (error) {
    await terminar();
    throw error;
  }
  return terminar;
}
