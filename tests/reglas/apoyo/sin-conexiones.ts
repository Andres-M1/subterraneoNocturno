import { vi } from "vitest";

// Los tests de reglas nunca se conectan: la base se reemplaza por un objeto
// vacío y cualquier pedido a internet falla.
vi.mock("@/lib/db", () => ({ db: {} }));
vi.stubGlobal("fetch", () => {
  throw new Error("Los tests de reglas no usan internet.");
});
