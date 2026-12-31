// Genera ADMIN_PASSWORD_HASH y SESSION_SECRET y los muestra en pantalla.
// Con --guardar los escribe en .env.local, junto con ADMIN_USER.
import { randomBytes } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";
import { createInterface } from "node:readline/promises";
import { Writable } from "node:stream";
import { hash } from "bcryptjs";

// La salida descarta todo, para que la contraseña no se vea al escribirla.
const salidaOculta = new Writable({
  write(_texto, _codificacion, listo) {
    listo();
  },
});
const lector = createInterface({
  input: process.stdin,
  output: salidaOculta,
  terminal: true,
});
lector.on("SIGINT", () => process.exit(130));

async function preguntar(texto) {
  process.stdout.write(texto);
  const respuesta = await lector.question("");
  process.stdout.write("\n");
  return respuesta;
}

function salirConError(mensaje) {
  console.error(mensaje);
  process.exit(1);
}

const guardar = process.argv.includes("--guardar");
const usuario = guardar
  ? (await preguntar("Usuario (no se ve al escribir): ")).trim()
  : "";
if (guardar && !/^[\w.-]{3,100}$/.test(usuario)) {
  salirConError("Usá 3 caracteres o más: letras sin tilde, números, . _ o -");
}

console.log("Contraseña: 16 caracteres o más. Lo más fácil es usar varias palabras sueltas.");
const clave = await preguntar("Contraseña nueva (no se ve al escribir): ");
if (clave.length < 16) {
  salirConError("Usá al menos 16 caracteres. Por ejemplo, 4 o 5 palabras que no tengan relación entre sí.");
}
if (Buffer.byteLength(clave) > 72) salirConError("Usá como máximo 72 bytes.");
if ((await preguntar("Repetila: ")) !== clave) {
  salirConError("Las contraseñas no coinciden.");
}
lector.close();

// En base64 no hay "$", que Next.js interpretaría como una variable.
const variables = {
  ADMIN_PASSWORD_HASH: Buffer.from(await hash(clave, 12)).toString("base64"),
  SESSION_SECRET: randomBytes(32).toString("base64url"),
};

if (guardar) {
  let contenido = readFileSync(".env.local", "utf8");
  for (const [nombre, valor] of Object.entries({
    ADMIN_USER: usuario,
    ...variables,
  })) {
    const linea = `${nombre}="${valor}"`;
    const existente = new RegExp(`^${nombre}=.*$`, "m");
    contenido = existente.test(contenido)
      ? contenido.replace(existente, linea)
      : `${contenido.trimEnd()}\n${linea}\n`;
  }
  writeFileSync(".env.local", contenido);
  console.log(`\nListo: .env.local actualizado para el usuario "${usuario}".`);
} else {
  console.log();
  for (const [nombre, valor] of Object.entries(variables)) {
    console.log(`${nombre}=${valor}`);
  }
}
