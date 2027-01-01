import { describe, expect, it } from "vitest";
import { agruparPorLetra, letraDeGrupo, normalizarNombreBanda } from "@/lib/nombres-bandas";
import { elegirNoticiasInicio } from "@/lib/noticias";
import { bloquesDeTexto, fragmentosDeLinea } from "@/lib/texto-nota";

const normal = (texto: string) => ({ texto, negrita: false });
const negrita = (texto: string) => ({ texto, negrita: true });

describe("texto de las notas", () => {
  it("una línea vacía separa párrafos y un salto simple se respeta", () => {
    expect(bloquesDeTexto("uno\r\ndos\r\n\r\ntres")).toEqual([
      { tipo: "parrafo", lineas: [[normal("uno")], [normal("dos")]] },
      { tipo: "parrafo", lineas: [[normal("tres")]] },
    ]);
  });
  it("## es un subtítulo y corta el párrafo", () => {
    expect(bloquesDeTexto("uno\n## Título\ndos")).toEqual([
      { tipo: "parrafo", lineas: [[normal("uno")]] },
      { tipo: "subtitulo", fragmentos: [normal("Título")] },
      { tipo: "parrafo", lineas: [[normal("dos")]] },
    ]);
  });
  it.each(["##Sin espacio", "## ", "# Otro"])("%j no es un subtítulo", (linea) => {
    expect(bloquesDeTexto(linea)[0].tipo).toBe("parrafo");
  });
  it("**así** va en negrita y un ** sin cerrar queda como texto", () => {
    expect(fragmentosDeLinea("Hola **mundo** y **más")).toEqual([
      normal("Hola "),
      negrita("mundo"),
      normal(" y **más"),
    ]);
  });
  it("el HTML queda como texto", () => {
    const html = "<script>alert(1)</script>";
    expect(bloquesDeTexto(html)).toEqual([{ tipo: "parrafo", lineas: [[normal(html)]] }]);
  });
  it("vacío no da ningún bloque", () => {
    expect(bloquesDeTexto("\n  \n")).toEqual([]);
  });
});

describe("noticias del inicio", () => {
  const noticia = (id: number, destacada = false) => ({ id, destacada });
  const elegidas = (noticias: ReturnType<typeof noticia>[]) => elegirNoticiasInicio(noticias).map(({ id }) => id);

  it("sin destacadas, van las 3 últimas", () => {
    expect(elegidas([noticia(1), noticia(2), noticia(3), noticia(4)])).toEqual([1, 2, 3]);
  });
  it("las destacadas van primero y se completa con las últimas", () => {
    expect(elegidas([noticia(1), noticia(2), noticia(3), noticia(4, true)])).toEqual([4, 1, 2]);
  });
  it("con más de 3 destacadas, van las 3 más nuevas", () => {
    expect(elegidas([noticia(1), noticia(2, true), noticia(3, true), noticia(4, true), noticia(5, true)])).toEqual([
      2, 3, 4,
    ]);
  });
  it("con menos de 3, van las que haya", () => {
    expect(elegidas([noticia(1)])).toEqual([1]);
    expect(elegidas([])).toEqual([]);
  });
});

describe("nombres de bandas", () => {
  it("no distingue mayúsculas, tildes ni espacios de más", () => {
    expect(normalizarNombreBanda("  Mötley   CRÜE ")).toBe("motley crue");
    expect(normalizarNombreBanda("METALLICA")).toBe(normalizarNombreBanda(" metallica "));
  });
  it.each([
    ["Ángeles", "A"],
    ["ñandú", "Ñ"],
    ["2 Minutos", "#"],
    ["¡Bang!", "#"],
  ])("%s va en el grupo %s", (nombre, letra) => {
    expect(letraDeGrupo(nombre)).toBe(letra);
  });
  it("ordena los grupos: #, A-Z y la Ñ después de la N", () => {
    const bandas = ["Opeth", "Ñu", "Zeta", "Nirvana", "2 Minutos", "Ábrete", "Abba"].map((nombre) => ({ nombre }));
    const grupos = agruparPorLetra(bandas);
    expect(grupos.map(([letra]) => letra)).toEqual(["#", "A", "N", "Ñ", "O", "Z"]);
    expect(grupos[1][1].map(({ nombre }) => nombre)).toEqual(["Abba", "Ábrete"]);
  });
});
