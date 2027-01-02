import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, statSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import sharp from "sharp";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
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
  tablasDelSchema,
  textoDeError,
} from "../../scripts/respaldo-reglas.mjs";
import { hacerRespaldo, textoDeResumen } from "../../scripts/respaldo.mjs";

// Todo con datos inventados: ni la base real, ni internet, ni .env.produccion.
const HOST_REAL = "ep-falling-sun-blljfyyk.us-east-1.aws.neon.tech";
const direccionCon = (host: string, resto = "") => `postgresql://usuario:cl%40ve@${host}/base${resto}`;
const enBlob = (ruta: string) => `https://${HOST_BLOB_WEB}/${ruta}`;
const crearImagen = (formato: "jpeg" | "png" | "webp" | "gif") =>
  sharp({ create: { width: 60, height: 60, channels: 3, background: "teal", noise: { type: "gaussian", mean: 128, sigma: 40 } } })
    .toFormat(formato)
    .toBuffer();
const responder = (contenido: Buffer, opciones?: ResponseInit) => new Response(new Uint8Array(contenido), opciones);

describe("conexión del respaldo", () => {
  it("prefiere la directa, y si no está usa la del pooler", () => {
    const pooler = HOST_REAL.replace(".", "-pooler.");
    const variables = { SUBTERRANEO_DB_DATABASE_URL: direccionCon(pooler) };
    expect(elegirConexion(variables).host).toBe(pooler);
    const conDirecta = { ...variables, SUBTERRANEO_DB_DATABASE_URL_UNPOOLED: direccionCon(HOST_REAL) };
    expect(elegirConexion(conDirecta).host).toBe(HOST_REAL);
  });
  it("ignora los parámetros de la dirección y verifica el certificado", () => {
    const direccion = direccionCon(HOST_REAL, "?host=otro-sitio.com&sslmode=disable");
    expect(elegirConexion({ SUBTERRANEO_DB_DATABASE_URL_UNPOOLED: direccion })).toEqual({
      host: HOST_REAL,
      port: 5432,
      user: "usuario",
      password: "cl@ve",
      database: "base",
      ssl: { rejectUnauthorized: true },
    });
  });
  it.each([
    "",
    "cl@ve-suelta",
    direccionCon("ep-wild-dream-blys8w0l.us-east-1.aws.neon.tech"),
    direccionCon("ep-falling-sun-blljfyyk.otro-sitio.com"),
    direccionCon("ep-falling-sun-blljfyykx.us-east-1.aws.neon.tech"),
    direccionCon("otro-sitio.com", `?host=${HOST_REAL}`),
    `https://usuario:cl%40ve@${HOST_REAL}/base`,
  ])("frena con otra dirección, sin mostrarla (%#)", (direccion) => {
    const elegir = () => elegirConexion({ SUBTERRANEO_DB_DATABASE_URL_UNPOOLED: direccion });
    expect(elegir).toThrow(ErrorRespaldo);
    expect(elegir).not.toThrow(/cl@ve|cl%40ve|usuario|neon\.tech|otro-sitio/);
  });
  it("de un error ajeno muestra solo el código", () => {
    const error = Object.assign(new Error(`getaddrinfo ${HOST_REAL} cl@ve`), { code: "ENOTFOUND" });
    expect(textoDeError(error)).toBe("error inesperado (código ENOTFOUND)");
    expect(textoDeError(new Error("cl@ve"))).toBe("error inesperado");
    expect(textoDeError({ code: direccionCon(HOST_REAL) })).toBe("error inesperado");
  });
});

describe("tablas del respaldo", () => {
  it("suma las nuevas, deja afuera las internas y detecta las que faltan", () => {
    const enLaBase = ["Banda", "IntentoLogin", "TablaNueva", "_prisma_migrations"];
    expect(elegirTablas(enLaBase, ["Banda", "IntentoLogin", "Nota"])).toEqual({
      tablas: ["Banda", "TablaNueva"],
      faltantes: ["Nota"],
    });
  });
  it("lee las tablas del schema del proyecto", () => {
    const tablas = tablasDelSchema(readFileSync("prisma/schema.prisma", "utf8"));
    expect(tablas).toEqual(expect.arrayContaining(["Numero", "Nota", "Mensaje", "Apariencia"]));
  });
});

describe("imágenes del respaldo", () => {
  it("encuentra las sueltas y las de listas, sin repetir", () => {
    const filas = [
      JSON.stringify({ paginasUrls: [enBlob("notas/a.webp"), enBlob("notas/b.webp")], portadaUrl: null }),
      JSON.stringify({ paginasUrls: [], portadaUrl: enBlob("notas/a.webp") }),
    ];
    const { imagenes, avisos } = buscarImagenes([{ tabla: "Nota", filas }]);
    expect([...imagenes.keys()]).toEqual([enBlob("notas/a.webp"), enBlob("notas/b.webp")]);
    expect([...(imagenes.get(enBlob("notas/a.webp")) ?? [])]).toEqual(["Nota.paginasUrls", "Nota.portadaUrl"]);
    expect(avisos).toEqual([]);
  });
  it("avisa de los links externos con tabla y columna, sin descargarlos", () => {
    const filas = [JSON.stringify({ imagenUrl: `https://${HOST_BLOB_WEB}.otro-sitio.com/a.webp`, link: "https://example.com" })];
    const { imagenes, avisos } = buscarImagenes([{ tabla: "Banda", filas }]);
    expect(imagenes.size).toBe(0);
    expect(avisos).toEqual([expect.stringMatching(/^Banda\.imagenUrl .*no es de nuestro Blob/)]);
  });
  it("avisa si hay una imagen nuestra en una columna con otro nombre", () => {
    const filas = [JSON.stringify({ afiche: enBlob("afiches/a.webp") })];
    expect(buscarImagenes([{ tabla: "Recital", filas }]).avisos).toEqual([expect.stringContaining("Recital.afiche")]);
  });
  it("usa la misma ruta que en Blob y rechaza las raras", () => {
    expect(archivoDeImagen(enBlob("notas/nota-aB1.webp"))).toBe("imagenes/notas/nota-aB1.webp");
    for (const ruta of ["", "notas/", "notas/%2e%2e%2fa.webp", "notas/.oculta", "a.webp?x=1", "notas//a.webp"]) {
      expect(() => archivoDeImagen(enBlob(ruta))).toThrow(ErrorRespaldo);
    }
  });
  it.each(["jpeg", "png", "webp"] as const)("acepta un %s entero y rechaza uno cortado", async (formato) => {
    const imagen = await crearImagen(formato);
    await expect(comprobarImagen(imagen)).resolves.toBe(formato);
    await expect(comprobarImagen(imagen.subarray(0, imagen.length * 0.7))).rejects.toThrow(ErrorRespaldo);
  });
  it("rechaza lo que no es JPG, PNG ni WebP", async () => {
    for (const falsa of [Buffer.from("<html>404</html>"), Buffer.alloc(0), await crearImagen("gif")]) {
      await expect(comprobarImagen(falsa)).rejects.toThrow(ErrorRespaldo);
    }
  });
  it("reintenta si falla la red, pero no con un 404", async () => {
    const contenido = Buffer.from("imagen");
    const conCorte = vi.fn().mockRejectedValueOnce(new Error("corte")).mockResolvedValueOnce(responder(contenido));
    await expect(descargarImagen("x", { pedir: conCorte, pausaMs: 0 })).resolves.toEqual(contenido);
    const con404 = vi.fn(async () => responder(contenido, { status: 404 }));
    await expect(descargarImagen("x", { pedir: con404, pausaMs: 0 })).rejects.toThrow("HTTP 404");
    expect(con404).toHaveBeenCalledTimes(1);
  });
  it("rechaza una descarga más corta que lo anunciado", async () => {
    const pedir = async () => responder(Buffer.from("imagen"), { headers: { "content-length": "99" } });
    await expect(descargarImagen("x", { pedir, pausaMs: 0 })).rejects.toThrow("incompleta");
  });
});

describe("carpeta y resultado del respaldo", () => {
  let base: string;
  beforeEach(() => {
    base = join(mkdtempSync(join(tmpdir(), "respaldo-")), "respaldos");
  });
  afterEach(() => rmSync(join(base, ".."), { recursive: true }));

  const FECHA = new Date(2027, 0, 2, 15, 30, 0);
  const permisos = (ruta: string) => statSync(ruta).mode & 0o777;

  // Una conexión inventada, con una sola tabla.
  type DatosCliente = { filas?: string[]; cantidad?: number; soloLectura?: string };
  function crearCliente({ filas = [], cantidad = filas.length, soloLectura = "on" }: DatosCliente = {}) {
    const consultas: string[] = [];
    const query = async (sql: string) => {
      consultas.push(sql);
      if (sql.includes("transaction_read_only")) return { rows: [{ solo_lectura: soloLectura }] };
      if (sql.includes("pg_class")) return { rows: [{ tabla: "Banda", columna: "id", tipo: "text", obligatoria: true }] };
      if (sql.includes("_prisma_migrations")) return { rows: [{ nombre: "20270101_prueba" }] };
      if (sql.includes("count(*)")) return { rows: [{ cantidad }] };
      return { rows: filas.map((fila) => ({ fila })) };
    };
    return { consultas, connect: async () => {}, end: async () => {}, query };
  }
  const respaldar = (cliente: ReturnType<typeof crearCliente>, pedir = async () => responder(Buffer.alloc(0), { status: 404 })) =>
    hacerRespaldo({
      cliente,
      carpeta: crearCarpeta(base, FECHA),
      tablasEsperadas: ["Banda"],
      opcionesDescarga: { pedir, pausaMs: 0 },
      fecha: FECHA,
    });

  it("nace INCOMPLETA, solo para el usuario, y nunca pisa otra", () => {
    const carpeta = crearCarpeta(base, FECHA);
    expect(carpeta).toBe(join(base, "2027-01-02_15-30-00_INCOMPLETA"));
    expect([permisos(base), permisos(carpeta)]).toEqual([0o700, 0o700]);
    expect(() => crearCarpeta(base, FECHA)).toThrow(ErrorRespaldo);
    rmSync(carpeta, { recursive: true });
    mkdirSync(join(base, "2027-01-02_15-30-00"));
    expect(() => crearCarpeta(base, FECHA)).toThrow(ErrorRespaldo);
  });

  it("completo: saca la marca y guarda el texto exacto de Postgres", async () => {
    const fila = `{"id":"1","precio":12345678901234567890.10, "imagenUrl":"${enBlob("bandas/a.png")}"}`;
    const cliente = crearCliente({ filas: [fila] });
    const imagen = await crearImagen("png");
    const resultado = await respaldar(cliente, async () => responder(imagen));

    expect(resultado.errores).toEqual([]);
    expect(resultado.carpeta).toBe(join(base, "2027-01-02_15-30-00"));
    expect(readdirSync(base)).toEqual(["2027-01-02_15-30-00"]);
    const datos = join(resultado.carpeta, "datos/Banda.jsonl");
    expect(readFileSync(datos, "utf8")).toBe(`${fila}\n`);
    expect(permisos(datos)).toBe(0o600);
    expect(readFileSync(join(resultado.carpeta, "imagenes/bandas/a.png"))).toEqual(imagen);
    expect(JSON.parse(readFileSync(join(resultado.carpeta, "imagenes.json"), "utf8"))).toMatchObject([
      { direccion: enBlob("bandas/a.png"), archivo: "imagenes/bandas/a.png", bytes: imagen.length },
    ]);
    expect(textoDeResumen(resultado)).toContain("Respaldo completo");
  });

  it("solo lee, en una única transacción READ ONLY", async () => {
    const cliente = crearCliente();
    await respaldar(cliente);
    expect(cliente.consultas[0]).toBe("BEGIN TRANSACTION ISOLATION LEVEL REPEATABLE READ, READ ONLY");
    expect(cliente.consultas.at(-1)).toBe("ROLLBACK");
    for (const consulta of cliente.consultas.slice(1, -1)) expect(consulta.trim()).toMatch(/^SELECT /);
  });

  it("si la base no acepta el modo de solo lectura, no lee las tablas", async () => {
    const cliente = crearCliente({ soloLectura: "off" });
    await expect(respaldar(cliente)).rejects.toThrow("solo lectura");
    expect(cliente.consultas).toHaveLength(3);
  });

  it("un link externo es solo un aviso", async () => {
    const resultado = await respaldar(crearCliente({ filas: ['{"imagenUrl":"https://example.com/a.png"}'] }));
    expect(resultado.errores).toEqual([]);
    expect(existsSync(join(base, "2027-01-02_15-30-00"))).toBe(true);
    expect(textoDeResumen(resultado)).toContain("Banda.imagenUrl");
  });

  it.each([
    ["una imagen nuestra que falta", { filas: [`{"imagenUrl":"${enBlob("bandas/a.png")}"}`] }, "HTTP 404"],
    ["un conteo que no coincide", { filas: ['{"id":"1"}'], cantidad: 2 }, "la base tiene 2 registros y se guardaron 1"],
  ])("queda INCOMPLETO con %s", async (_caso, datos, problema) => {
    const resultado = await respaldar(crearCliente(datos));
    expect(resultado.errores).toEqual([expect.stringContaining(problema)]);
    expect(readdirSync(base)).toEqual(["2027-01-02_15-30-00_INCOMPLETA"]);
    expect(textoDeResumen(resultado)).toContain("RESPALDO INCOMPLETO");
  });
});
