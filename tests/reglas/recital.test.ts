import { describe, expect, it } from "vitest";
import { separarRecitales } from "@/lib/agenda";
import { esquemaRecital, linkPerfilInstagram } from "@/lib/validaciones";

const RECITAL = {
  titulo: "Banda Uno + Banda Dos",
  fecha: "2027-05-31",
  hora: "21:30",
  lugar: "Un lugar",
  ciudad: "La Plata",
  flyerUrl: "https://ejemplo.public.blob.vercel-storage.com/flyers/flyer.webp",
  linkEntradas: "",
  aliasTransferencia: "",
  titularTransferencia: "",
  contactoComprobante: "",
};
const ALIAS = "banda.rock.2026";

function validar(cambios: Partial<typeof RECITAL>) {
  return esquemaRecital.safeParse({ ...RECITAL, ...cambios });
}

// Campos con error, con su mensaje.
function errores(cambios: Partial<typeof RECITAL>) {
  return validar(cambios).error?.issues.map(({ path, message }) => `${String(path[0])}: ${message}`) ?? [];
}

describe("link de entradas", () => {
  it("vacío se guarda como null", () => {
    expect(validar({ linkEntradas: "" }).data?.linkEntradas).toBeNull();
  });
  it("acepta https", () => {
    expect(validar({ linkEntradas: "https://entradas.com/show" }).data?.linkEntradas).toBe(
      "https://entradas.com/show",
    );
  });
  it.each(["http://entradas.com/show", "entradas.com", "javascript:alert(1)"])("rechaza %s", (link) => {
    expect(validar({ linkEntradas: link }).success).toBe(false);
  });
});

describe("alias, CBU y CVU", () => {
  it.each([
    ["alias de 6", "abc.12"],
    ["alias de 20", "a".repeat(20)],
    ["CBU de 22 números", "1".repeat(22)],
  ])("acepta %s", (_caso, alias) => {
    expect(validar({ aliasTransferencia: alias }).data?.aliasTransferencia).toBe(alias);
  });
  it.each([
    ["alias de 5", "abc.1"],
    ["alias de 21", "a".repeat(21)],
    ["alias con tilde", "canción.rock"],
    ["alias con ñ", "compañia.rock"],
    ["CBU de 21 números", "1".repeat(21)],
    ["CBU de 23 números", "1".repeat(23)],
  ])("rechaza %s", (_caso, alias) => {
    expect(validar({ aliasTransferencia: alias }).success).toBe(false);
  });
  it("vacío se guarda como null", () => {
    expect(validar({}).data?.aliasTransferencia).toBeNull();
  });
});

describe("nombre y comprobante sin alias", () => {
  it("rechaza el nombre solo", () => {
    expect(errores({ titularTransferencia: "Juana Pérez" })).toEqual(["titularTransferencia: faltaAlias"]);
  });
  it("rechaza el comprobante solo", () => {
    expect(errores({ contactoComprobante: "@banda" })).toEqual(["contactoComprobante: faltaAlias"]);
  });
  it("marca los dos si faltan los dos", () => {
    expect(errores({ titularTransferencia: "Juana", contactoComprobante: "@banda" })).toEqual([
      "titularTransferencia: faltaAlias",
      "contactoComprobante: faltaAlias",
    ]);
  });
  it("los acepta con alias", () => {
    expect(
      errores({ aliasTransferencia: ALIAS, titularTransferencia: "Juana", contactoComprobante: "@banda" }),
    ).toEqual([]);
  });
});

describe("texto del comprobante y del nombre", () => {
  const limpiar = (contactoComprobante: string) =>
    validar({ aliasTransferencia: ALIAS, contactoComprobante }).data?.contactoComprobante;

  it("quita los caracteres invisibles de un celular pegado", () => {
    expect(limpiar("\u202A+54 9 221\u200B 555-1234\u202C\uFEFF")).toBe("+54 9 221 555-1234");
  });
  it("pasa los saltos de línea a un espacio", () => {
    expect(limpiar("Juan\r\n221\u2028555-1234\n")).toBe("Juan 221 555-1234");
  });
  it("si solo tenía invisibles, queda null", () => {
    expect(limpiar("\u200B\n\u200D")).toBeNull();
  });
  it.each(["titularTransferencia", "contactoComprobante"] as const)("%s: acepta 100 letras y rechaza 101", (campo) => {
    expect(validar({ aliasTransferencia: ALIAS, [campo]: "a".repeat(100) }).success).toBe(true);
    expect(validar({ aliasTransferencia: ALIAS, [campo]: "a".repeat(101) }).success).toBe(false);
  });
  it("los invisibles no cuentan para el límite", () => {
    expect(limpiar("\u200B".repeat(20) + "a".repeat(100))).toBe("a".repeat(100));
  });
});

describe("@usuario de Instagram", () => {
  it.each(["@banda", "@banda.rock_2026", `@${"a".repeat(30)}`])("arma el link de %s", (texto) => {
    expect(linkPerfilInstagram(texto)).toBe(`https://www.instagram.com/${texto.slice(1)}/`);
  });
  it.each([
    "banda",
    "@",
    "@.banda",
    "@banda.",
    "@banda..rock",
    "@compañia",
    "@banda/otra",
    "@banda rock",
    "Juan @banda",
    `@${"a".repeat(31)}`,
  ])("deja como texto %s", (texto) => {
    expect(linkPerfilInstagram(texto)).toBeNull();
  });
});

describe("próximos y anteriores", () => {
  const recital = { fecha: new Date("2027-05-31T00:00:00Z") };
  // Argentina es UTC-3: su medianoche son las 03:00 UTC.
  it.each([
    ["al empezar el día", "2027-05-31T03:00:00Z"],
    ["a las 21:30, cuando en UTC ya es mañana", "2027-06-01T00:30:00Z"],
    ["un segundo antes de la medianoche", "2027-06-01T02:59:59Z"],
  ])("el de hoy sigue como próximo %s", (_caso, ahora) => {
    expect(separarRecitales([recital], new Date(ahora))).toEqual({ proximos: [recital], anteriores: [] });
  });
  it("pasa a anterior a la medianoche de Argentina", () => {
    expect(separarRecitales([recital], new Date("2027-06-01T03:00:00Z"))).toEqual({
      proximos: [],
      anteriores: [recital],
    });
  });
});
