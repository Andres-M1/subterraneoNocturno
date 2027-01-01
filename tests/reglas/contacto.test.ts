import { describe, expect, it } from "vitest";
import { comienzoDelMensaje } from "@/lib/mensajes";
import { esquemaMensaje } from "@/lib/validaciones";

const MENSAJE = {
  nombre: "Juana",
  apellido: "Pérez",
  pais: "Argentina",
  email: "juana@ejemplo.com",
  texto: "Hola.\r\n\r\nMe gusta el zine.",
};
const esValido = (cambios: Partial<typeof MENSAJE>) => esquemaMensaje.safeParse({ ...MENSAJE, ...cambios }).success;

describe("formulario de Contacto", () => {
  it("acepta un mensaje completo y respeta los párrafos", () => {
    expect(esquemaMensaje.parse(MENSAJE)).toEqual({ ...MENSAJE, texto: "Hola.\n\nMe gusta el zine." });
  });
  it.each(["nombre", "apellido", "pais", "email", "texto"] as const)("%s es obligatorio", (campo) => {
    expect(esValido({ [campo]: "   " })).toBe(false);
  });
  it.each([
    ["nombre", 80],
    ["apellido", 80],
    ["pais", 60],
    ["texto", 2000],
  ] as const)("%s: hasta %i caracteres", (campo, maximo) => {
    expect(esValido({ [campo]: "a".repeat(maximo) })).toBe(true);
    expect(esValido({ [campo]: "a".repeat(maximo + 1) })).toBe(false);
  });
  it.each(["juana", "juana@", "@ejemplo.com", "juana@ejemplo", "jua na@ejemplo.com", "a@b.com\nBcc: c@d.com"])(
    "rechaza el mail %j",
    (email) => {
      expect(esValido({ email })).toBe(false);
    },
  );
  it("no acepta saltos de línea en el nombre", () => {
    expect(esValido({ nombre: "Juana\nPérez" })).toBe(false);
  });
  it.each(["nombre", "texto"] as const)("%s: rechaza los caracteres que dan vuelta el texto", (campo) => {
    expect(esValido({ [campo]: "Hola \u202Eodnum" })).toBe(false);
  });
  it("rechaza otros caracteres de control en el mensaje", () => {
    expect(esValido({ texto: "Hola\u0000" })).toBe(false);
  });
});

it("el comienzo del mensaje va en una línea y se corta", () => {
  expect(comienzoDelMensaje("Hola\n\nmundo")).toBe("Hola mundo");
  expect(comienzoDelMensaje("a".repeat(141))).toBe(`${"a".repeat(140)}…`);
});
