import { z } from "zod";

export const esquemaLogin = z.object({
  usuario: z.string().trim().min(1).max(100),
  // bcrypt ignora todo lo que pase de 72 bytes.
  clave: z
    .string()
    .min(1)
    .refine((clave) => Buffer.byteLength(clave) <= 72),
});

export const esquemaIdNumero = z.uuid();

// Link opcional a un archivo en Google Drive. Vacío se guarda como null.
// Se exige el host exacto para que no pasen dominios parecidos
// como drive.google.com.otro-sitio.com.
export const esquemaLinkDescarga = z
  .string()
  .trim()
  .max(500)
  .refine((texto) => texto === "" || esLinkDeDrive(texto))
  // Se guarda normalizada (por ejemplo, el host en minúsculas).
  .transform((texto) => (texto ? new URL(texto).href : null));

function esLinkDeDrive(texto: string) {
  try {
    const url = new URL(texto);
    return (
      url.protocol === "https:" &&
      url.hostname === "drive.google.com" &&
      url.port === "" &&
      url.username === "" &&
      url.password === ""
    );
  } catch {
    return false;
  }
}

export const esquemaNumero = z.object({
  titulo: z.string().trim().min(1).max(200),
  numero: z.coerce.number().int().min(1).max(100000),
  // Viene de <input type="date">: AAAA-MM-DD.
  fecha: z.iso.date(),
  descripcion: z.string().trim().max(2000),
  pdfUrl: z.url({ protocol: /^https$/ }).max(500),
  portadaUrl: z.url({ protocol: /^https$/ }).max(500),
  linkDescarga: esquemaLinkDescarga,
});

// Ruta que pide el navegador para subir un archivo, por ejemplo
// "pdfs/pdf.pdf" o "portadas/portada.webp" (ver rutaParaArchivo).
export const esquemaRutaSubida = z.union([
  z.literal("pdfs/pdf.pdf"),
  z.enum(["portadas/portada.jpg", "portadas/portada.png", "portadas/portada.webp"]),
]);
