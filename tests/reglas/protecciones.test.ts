import { describe, expect, it } from "vitest";
import { comprobarBaseDePrueba, comprobarProtecciones, crearEntorno } from "../web/apoyo/entorno";

// Las protecciones de los tests del navegador, con datos inventados.
const conHost = (host: string, resto = "") => ({
  SUBTERRANEO_DB_DATABASE_URL: `postgresql://usuario:secreto@${host}/base${resto}`,
});
const HOST_PRUEBA = "ep-wild-dream-blys8w0l-pooler.us-east-1.aws.neon.tech";
const REALES = {
  ...conHost(HOST_PRUEBA),
  ADMIN_USER: "real",
  ADMIN_PASSWORD_HASH: "real",
  SESSION_SECRET: "real",
  BLOB_READ_WRITE_TOKEN: "vercel_blob_rw_StoreInventado_secretoReal",
  BLOB_STORE_ID: "store_StoreInventado",
  VERCEL_OIDC_TOKEN: "a.b.real",
  OTRO_SECRETO: "real",
};

describe("base de los tests del navegador", () => {
  it.each([HOST_PRUEBA, HOST_PRUEBA.replace("-pooler", "")])("acepta %s", (host) => {
    expect(() => comprobarBaseDePrueba(conHost(host))).not.toThrow();
  });
  it.each([
    conHost("ep-falling-sun-blljfyyk-pooler.us-east-1.aws.neon.tech"),
    conHost("ep-wild-dream-blys8w0l.otro-sitio.com"),
    conHost("ep-wild-dream-blys8w0lx.us-east-1.aws.neon.tech"),
    conHost(HOST_PRUEBA, "?host=ep-falling-sun-blljfyyk.us-east-1.aws.neon.tech"),
    { SUBTERRANEO_DB_DATABASE_URL: "" },
    {},
  ])("corta con otra base, sin mostrar la dirección (%#)", (variables) => {
    expect(() => comprobarBaseDePrueba(variables)).toThrow(/^Tests frenados: (?!.*secreto)/);
  });
});

describe("credenciales de los tests del navegador", () => {
  it("el entorno creado cumple todo y no lleva ningún secreto real", () => {
    const { variables } = crearEntorno(REALES);
    expect(() => comprobarProtecciones(variables, REALES)).not.toThrow();
    expect(variables.OTRO_SECRETO).toBe("");
    expect(Object.values(variables)).not.toContain("real");
  });
  it.each([
    "BLOB_READ_WRITE_TOKEN",
    "BLOB_STORE_ID",
    "VERCEL_OIDC_TOKEN",
    "ADMIN_USER",
    "ADMIN_PASSWORD_HASH",
    "SESSION_SECRET",
  ] as const)("corta si %s es el real o falta", (nombre) => {
    const { variables } = crearEntorno(REALES);
    expect(() => comprobarProtecciones({ ...variables, [nombre]: REALES[nombre] }, REALES)).toThrow("Tests frenados");
    expect(() => comprobarProtecciones({ ...variables, [nombre]: undefined }, REALES)).toThrow("Tests frenados");
  });
  it.each(["kzumdgwpg68nlbgm", "KzumdGwpg68NlbGm"])("corta si el store de Blob es el de la web (%s)", (store) => {
    const conStoreDeLaWeb = { ...REALES, BLOB_READ_WRITE_TOKEN: `vercel_blob_rw_${store}_secretoReal` };
    const { variables } = crearEntorno(conStoreDeLaWeb);
    expect(() => comprobarProtecciones(variables, conStoreDeLaWeb)).toThrow(
      "Tests frenados: falta una protección (store de Blob distinto del de la web).",
    );
  });
  it.each(["VERCEL_BLOB_API_URL", "VERCEL_OIDC_TOKEN_FILE", "NEXT_PUBLIC_VERCEL_BLOB_API_URL"])(
    "corta si cambia %s",
    (nombre) => {
      const { variables } = crearEntorno(REALES);
      expect(() => comprobarProtecciones({ ...variables, [nombre]: "https://vercel.com/api/blob" }, REALES)).toThrow(
        "Tests frenados",
      );
    },
  );
});
