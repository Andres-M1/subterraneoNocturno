import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { crearSesion, esSesionValida } from "@/lib/auth";

const { guardarCookie } = vi.hoisted(() => ({ guardarCookie: vi.fn() }));
vi.mock("next/headers", () => ({ cookies: async () => ({ set: guardarCookie }) }));

const OCHO_HORAS = 8 * 60 * 60 * 1000;
const AHORA = new Date("2027-01-01T12:00:00Z");

// Crea la sesión con el código real del sitio y devuelve la cookie.
async function cookieNueva(): Promise<string> {
  await crearSesion();
  return guardarCookie.mock.lastCall![1];
}

beforeEach(() => {
  vi.useFakeTimers({ now: AHORA });
  vi.stubEnv("SESSION_SECRET", "secreto-inventado-para-los-tests-0001");
  vi.stubEnv("ADMIN_PASSWORD_HASH", "hash-inventado");
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllEnvs();
});

describe("sesión del admin", () => {
  it("una recién creada es válida y su cookie es segura", async () => {
    expect(esSesionValida(await cookieNueva())).toBe(true);
    expect(guardarCookie.mock.lastCall![2]).toMatchObject({ httpOnly: true, secure: true, sameSite: "strict" });
  });
  it("vence a las 8 horas", async () => {
    const cookie = await cookieNueva();
    vi.setSystemTime(AHORA.getTime() + OCHO_HORAS - 1);
    expect(esSesionValida(cookie)).toBe(true);
    vi.setSystemTime(AHORA.getTime() + OCHO_HORAS);
    expect(esSesionValida(cookie)).toBe(false);
  });
  it("no vale con la firma alterada", async () => {
    const [venceEn, firma] = (await cookieNueva()).split(".");
    const alterada = (firma[0] === "A" ? "B" : "A") + firma.slice(1);
    expect(esSesionValida(`${venceEn}.${alterada}`)).toBe(false);
  });
  it("no vale si se estira el vencimiento", async () => {
    const [venceEn, firma] = (await cookieNueva()).split(".");
    expect(esSesionValida(`${Number(venceEn) + 1000}.${firma}`)).toBe(false);
  });
  it("no vale la de una contraseña anterior", async () => {
    const cookie = await cookieNueva();
    vi.stubEnv("ADMIN_PASSWORD_HASH", "otro-hash");
    expect(esSesionValida(cookie)).toBe(false);
  });
  it("no vale con otro secreto", async () => {
    const cookie = await cookieNueva();
    vi.stubEnv("SESSION_SECRET", "otro-secreto-inventado-para-tests-0002");
    expect(esSesionValida(cookie)).toBe(false);
  });
  it("no vale vacía ni con partes de más", async () => {
    const cookie = await cookieNueva();
    for (const valor of [undefined, "", ".", "123", `${cookie}.x`]) expect(esSesionValida(valor)).toBe(false);
  });
});
