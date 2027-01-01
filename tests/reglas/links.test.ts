import { describe, expect, it } from "vitest";
import {
  esquemaBanda,
  esquemaIlustrador,
  esquemaLinkCarpetaDrive,
  esquemaLinkFlipbook,
  normalizarLinkDrive,
} from "@/lib/validaciones";

const ID = "1AbCdEfGhIjKlMnOp_-9";

describe("Google Drive", () => {
  it.each([
    [`https://drive.google.com/file/d/${ID}/view?usp=sharing`, `https://drive.google.com/file/d/${ID}/view`],
    [`https://drive.google.com/file/u/1/d/${ID}/view`, `https://drive.google.com/file/d/${ID}/view`],
    [`https://drive.google.com/drive/folders/${ID}?usp=sharing`, `https://drive.google.com/drive/folders/${ID}`],
    [`https://drive.google.com/drive/u/0/folders/${ID}`, `https://drive.google.com/drive/folders/${ID}`],
    [
      `https://drive.google.com/file/d/${ID}/view?resourcekey=0-abc_DEF`,
      `https://drive.google.com/file/d/${ID}/view?resourcekey=0-abc_DEF`,
    ],
  ])("acepta %s", (link, esperado) => {
    expect(normalizarLinkDrive(link)).toBe(esperado);
    expect(esquemaLinkCarpetaDrive.parse(` ${link} `)).toBe(esperado);
  });
  it.each([
    "",
    `http://drive.google.com/file/d/${ID}/view`,
    `https://drive.google.com.otro-sitio.com/file/d/${ID}/view`,
    `https://otrodrive.google.com/file/d/${ID}/view`,
    `https://drive-google.com/file/d/${ID}/view`,
    `https://drive.google.com@otro-sitio.com/file/d/${ID}/view`,
    `https://drive.google.com:8443/file/d/${ID}/view`,
    `https://otro-sitio.com/?u=https://drive.google.com/file/d/${ID}/view`,
    "https://drive.google.com/",
    "https://drive.google.com/drive/my-drive",
  ])("rechaza %s", (link) => {
    expect(normalizarLinkDrive(link)).toBeNull();
    expect(esquemaLinkCarpetaDrive.safeParse(link).success).toBe(false);
  });
});

describe("FlipHTML5", () => {
  it.each(["https://fliphtml5.com/abcde/fghij/", "https://online.fliphtml5.com/abcde/fghij/"])("acepta %s", (link) => {
    expect(esquemaLinkFlipbook.parse(link)).toBe(link);
  });
  it("vacío se guarda como null", () => {
    expect(esquemaLinkFlipbook.parse("  ")).toBeNull();
  });
  it.each([
    "http://online.fliphtml5.com/abcde/",
    "https://otrofliphtml5.com/abcde/",
    "https://fliphtml5.com.otro-sitio.com/abcde/",
    "https://fliphtml5.com@otro-sitio.com/abcde/",
    "https://fliphtml5.co/abcde/",
  ])("rechaza %s", (link) => {
    expect(esquemaLinkFlipbook.safeParse(link).success).toBe(false);
  });
});

describe.each([
  ["banda", esquemaBanda.shape.linkInstagram],
  ["ilustrador", esquemaIlustrador.shape.linkInstagram],
])("Instagram de %s", (_duenio, esquema) => {
  it.each(["https://instagram.com/banda", "https://www.instagram.com/banda/"])("acepta %s", (link) => {
    expect(esquema.parse(link)).toBe(link);
  });
  it("vacío se guarda como null", () => {
    expect(esquema.parse("")).toBeNull();
  });
  it.each([
    "http://www.instagram.com/banda",
    "https://www.instagram.com.otro-sitio.com/banda",
    "https://otroinstagram.com/banda",
    "https://falso.instagram.com/banda",
    "https://instagram.com@otro-sitio.com/banda",
    "https://instagrarn.com/banda",
  ])("rechaza %s", (link) => {
    expect(esquema.safeParse(link).success).toBe(false);
  });
});
