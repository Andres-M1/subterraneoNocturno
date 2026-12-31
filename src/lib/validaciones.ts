import { z } from "zod";
import { RUTAS_DE_SUBIDA } from "./archivos";
import { hoyEnArgentina } from "./fechas";

export const esquemaLogin = z.object({
  usuario: z.string().trim().min(1).max(100),
  // bcrypt ignora todo lo que pase de 72 bytes.
  clave: z
    .string()
    .min(1)
    .refine((clave) => Buffer.byteLength(clave) <= 72),
});

export const esquemaIdNumero = z.uuid();

// Una URL https "limpia": sin puerto ni usuario/contraseña incrustados.
function parsearUrlHttps(texto: string) {
  try {
    const url = new URL(texto);
    const esLimpia =
      url.protocol === "https:" &&
      url.port === "" &&
      url.username === "" &&
      url.password === "";
    return esLimpia ? url : null;
  } catch {
    return null;
  }
}

// Solo un archivo o una carpeta concretos. Así no pasan la página de inicio
// ni "Mi unidad". Se acepta /u/<n>/ en el medio (cuenta de Google elegida).
const ID_DRIVE = "([A-Za-z0-9_-]{10,})";
// /file/d/<id>, /file/d/<id>/view o /file/u/<n>/d/<id>/view
const RUTA_ARCHIVO_DRIVE = new RegExp(`^/file/(?:u/\\d+/)?d/${ID_DRIVE}(?:/view)?/?$`);
// /drive/folders/<id> o /drive/u/<n>/folders/<id>
const RUTA_CARPETA_DRIVE = new RegExp(`^/drive/(?:u/\\d+/)?folders/${ID_DRIVE}/?$`);
const CLAVE_RECURSO_DRIVE = /^[A-Za-z0-9_-]{1,200}$/;

// Ruta estándar del archivo o la carpeta, o null si el link no es de ninguno.
function rutaEstandarDeDrive(ruta: string) {
  const idArchivo = RUTA_ARCHIVO_DRIVE.exec(ruta)?.[1];
  if (idArchivo) return `/file/d/${idArchivo}/view`;
  const idCarpeta = RUTA_CARPETA_DRIVE.exec(ruta)?.[1];
  if (idCarpeta) return `/drive/folders/${idCarpeta}`;
  return null;
}

// Devuelve el link (a un archivo o a una carpeta) en forma estándar,
// o null si no es válido. Se exige el host exacto para que no pasen
// dominios parecidos como drive.google.com.otro-sitio.com.
export function normalizarLinkDrive(texto: string) {
  const url = parsearUrlHttps(texto);
  if (!url || url.hostname !== "drive.google.com") return null;
  const rutaEstandar = rutaEstandarDeDrive(url.pathname);
  if (!rutaEstandar) return null;

  const linkNormalizado = new URL(`https://drive.google.com${rutaEstandar}`);
  // Algunos archivos y carpetas compartidos hace años necesitan resourcekey.
  const claveRecurso = url.searchParams.get("resourcekey");
  if (claveRecurso && CLAVE_RECURSO_DRIVE.test(claveRecurso)) {
    linkNormalizado.searchParams.set("resourcekey", claveRecurso);
  }
  return linkNormalizado.href;
}

function esLinkDeFlipHtml5(texto: string) {
  const url = parsearUrlHttps(texto);
  return (
    url !== null &&
    (url.hostname === "fliphtml5.com" || url.hostname.endsWith(".fliphtml5.com"))
  );
}

// Link de Drive al PDF o a su carpeta. Se guarda en la columna linkCarpetaDrive.
// Obligatorio en el formulario (en la base acepta vacío por los números viejos).
export const esquemaLinkCarpetaDrive = z
  .string()
  .trim()
  .max(500)
  .transform((texto, contexto) => {
    const linkNormalizado = normalizarLinkDrive(texto);
    if (!linkNormalizado) {
      contexto.addIssue({ code: "custom", message: "Link de Drive inválido" });
      return z.NEVER;
    }
    return linkNormalizado;
  });

// Opcional. Vacío se guarda como null.
export const esquemaLinkFlipbook = z
  .string()
  .trim()
  .max(500)
  .refine((texto) => texto === "" || esLinkDeFlipHtml5(texto))
  // Se guarda normalizada (por ejemplo, el host en minúsculas).
  .transform((texto) => (texto ? new URL(texto).href : null));

export const esquemaNumero = z.object({
  titulo: z.string().trim().min(1).max(200),
  numero: z.coerce.number().int().min(1).max(100000),
  // Viene de <input type="date">: AAAA-MM-DD.
  fecha: z.iso.date(),
  descripcion: z.string().trim().max(2000),
  portadaUrl: z.url({ protocol: /^https$/ }).max(500),
  linkCarpetaDrive: esquemaLinkCarpetaDrive,
  linkFlipbook: esquemaLinkFlipbook,
});

// Ruta que pide el navegador para subir una imagen, por ejemplo
// "portadas/portada.webp" o "flyers/flyer.jpg" (ver rutaParaArchivo).
export const esquemaRutaSubida = z
  .string()
  .refine((ruta) => RUTAS_DE_SUBIDA.includes(ruta));

// Link opcional a cualquier sitio https (por ejemplo, la venta de entradas).
// Vacío se guarda como null.
export const esquemaLinkHttpsOpcional = z
  .string()
  .trim()
  .max(500)
  .refine((texto) => texto === "" || parsearUrlHttps(texto) !== null)
  .transform((texto) => (texto ? new URL(texto).href : null));

// Hora opcional "HH:MM" de <input type="time">. Vacía se guarda como null.
const esquemaHoraOpcional = z
  .string()
  .trim()
  .refine((texto) => texto === "" || /^([01]\d|2[0-3]):[0-5]\d$/.test(texto))
  .transform((texto) => texto || null);

// Alias argentino (6 a 20 letras sin tildes ni ñ, números, puntos o guiones)
// o CBU/CVU (22 números).
const ALIAS_CBU_O_CVU = /^(?:[A-Za-z0-9.-]{6,20}|[0-9]{22})$/;

export const LARGO_MAXIMO_TITULAR = 100;
export const LARGO_MAXIMO_CONTACTO_COMPROBANTE = 100;

// Al pegar un celular (por ejemplo, desde WhatsApp) pueden venir caracteres
// invisibles o saltos de línea: los invisibles se quitan, y los saltos y
// espacios seguidos quedan como un solo espacio.
function limpiarTextoPegado(texto: string) {
  return texto
    .replace(/[\t\n\v\f\r\u0085\u2028\u2029]/g, " ")
    .replace(/[\p{Cc}\p{Cf}\p{Default_Ignorable_Code_Point}]/gu, "")
    .replace(/\s+/g, " ")
    .trim();
}

// Usuario de Instagram: 1 a 30 letras sin tildes, números, puntos o guiones
// bajos, sin punto al principio o al final ni dos seguidos.
const USUARIO_INSTAGRAM = /^@((?!\.)(?!.*\.\.)[A-Za-z0-9._]{1,30}(?<!\.))$/;

// Link al perfil si el texto es solamente "@usuario"; si no, null.
export function linkPerfilInstagram(texto: string) {
  const usuario = USUARIO_INSTAGRAM.exec(texto)?.[1];
  return usuario ? `https://www.instagram.com/${usuario}/` : null;
}

export const esquemaRecital = z
  .object({
    titulo: z.string().trim().min(1).max(200),
    // Viene de <input type="date">: AAAA-MM-DD.
    fecha: z.iso.date(),
    hora: esquemaHoraOpcional,
    lugar: z.string().trim().min(1).max(200),
    ciudad: z.string().trim().min(1).max(100),
    flyerUrl: z.url({ protocol: /^https$/ }).max(500),
    linkEntradas: esquemaLinkHttpsOpcional,
    // Opcionales. Vacíos se guardan como null.
    aliasTransferencia: z
      .string()
      .trim()
      .refine((texto) => texto === "" || ALIAS_CBU_O_CVU.test(texto))
      .transform((texto) => texto || null),
    titularTransferencia: z
      .string()
      .trim()
      .max(LARGO_MAXIMO_TITULAR)
      .transform((texto) => texto || null),
    contactoComprobante: z
      .string()
      .transform(limpiarTextoPegado)
      .refine((texto) => texto.length <= LARGO_MAXIMO_CONTACTO_COMPROBANTE)
      .transform((texto) => texto || null),
  })
  // El nombre o el contacto solos no sirven para transferir.
  .refine((recital) => !recital.titularTransferencia || recital.aliasTransferencia, {
    message: "faltaAlias",
    path: ["titularTransferencia"],
  })
  .refine((recital) => !recital.contactoComprobante || recital.aliasTransferencia, {
    message: "faltaAlias",
    path: ["contactoComprobante"],
  });

// Link opcional a un sitio puntual, validando el host exacto (o sus
// subdominios si se indica). Vacío se guarda como null.
function esquemaLinkDeSitio(hostsPermitidos: string[], aceptaSubdominios = false) {
  return z
    .string()
    .trim()
    .max(500)
    .refine((texto) => {
      if (texto === "") return true;
      const url = parsearUrlHttps(texto);
      if (!url) return false;
      return hostsPermitidos.some(
        (host) =>
          url.hostname === host || (aceptaSubdominios && url.hostname.endsWith(`.${host}`)),
      );
    })
    .transform((texto) => (texto ? new URL(texto).href : null));
}

export const esquemaBanda = z.object({
  nombre: z.string().trim().min(1).max(120),
  imagenUrl: z.url({ protocol: /^https$/ }).max(500),
  pais: z.string().trim().min(1).max(80),
  genero: z.string().trim().min(1).max(80),
  descripcion: z.string().trim().min(1).max(5000),
  linkInstagram: esquemaLinkDeSitio(["instagram.com", "www.instagram.com"]),
  // Las páginas de Bandcamp son subdominios: nombre.bandcamp.com.
  linkBandcamp: esquemaLinkDeSitio(["bandcamp.com"], true),
  linkSpotify: esquemaLinkDeSitio(["open.spotify.com"]),
  linkYoutube: esquemaLinkDeSitio([
    "youtube.com",
    "www.youtube.com",
    "m.youtube.com",
    "music.youtube.com",
    "youtu.be",
  ]),
  linkSitioWeb: esquemaLinkHttpsOpcional,
});

// Nombre visible de cada link, para los mensajes de error.
export const NOMBRE_LINK_BANDA = {
  linkInstagram: "Instagram",
  linkBandcamp: "Bandcamp",
  linkSpotify: "Spotify",
  linkYoutube: "YouTube",
  linkSitioWeb: "sitio web",
} as const;

export const ANIO_MINIMO_DISCO = 1900;

// Hasta el año que viene, por si se reseña un disco anunciado.
export function anioMaximoDisco() {
  return Number(hoyEnArgentina().slice(0, 4)) + 1;
}

export function mensajeAnioInvalido() {
  return `El año tiene que tener 4 números, entre ${ANIO_MINIMO_DISCO} y ${anioMaximoDisco()}.`;
}

export const esquemaResena = z.object({
  banda: z.string().trim().min(1).max(120),
  disco: z.string().trim().min(1).max(200),
  // Viene de un campo de texto: exactamente 4 números.
  anio: z
    .string()
    .trim()
    .regex(/^\d{4}$/)
    .transform(Number)
    .refine((anio) => anio >= ANIO_MINIMO_DISCO && anio <= anioMaximoDisco()),
  pais: z.string().trim().min(1).max(80),
  imagenUrl: z.url({ protocol: /^https$/ }).max(500),
});

export const esquemaIlustrador = z.object({
  nombre: z.string().trim().min(1).max(120),
  imagenUrl: z.url({ protocol: /^https$/ }).max(500),
  pais: z.string().trim().min(1).max(80),
  descripcion: z.string().trim().min(1).max(5000),
  linkInstagram: esquemaLinkDeSitio(["instagram.com", "www.instagram.com"]),
  linkSitioWeb: esquemaLinkHttpsOpcional,
});

// Nombre visible de cada link, para los mensajes de error.
export const NOMBRE_LINK_ILUSTRADOR = {
  linkInstagram: "Instagram",
  linkSitioWeb: "sitio web",
} as const;

export const MAXIMO_PAGINAS_NOTA = 12;
export const LARGO_MAXIMO_TEXTO_NOTA = 30000;

// Una nota es de un ilustrador o de una banda (nunca de los dos).
export const esquemaNota = z
  .object({
    titulo: z.string().trim().min(1).max(200),
    // Viene de <input type="date">: AAAA-MM-DD.
    fecha: z.iso.date(),
    // Opcional. Vacío se guarda como null.
    autor: z
      .string()
      .trim()
      .max(120)
      .transform((texto) => texto || null),
    tipoDuenio: z.enum(["ilustrador", "banda"]),
    idDuenio: z.uuid(),
    // Opcional. Vacío se guarda como null. Se muestra con mostrarTextoNota,
    // que nunca interpreta HTML.
    texto: z
      .string()
      .max(LARGO_MAXIMO_TEXTO_NOTA)
      // Saltos de línea de Windows a los comunes; sin espacios al final.
      .transform((texto) => texto.replace(/\r\n?/g, "\n").trimEnd())
      .transform((texto) => (texto.trim() ? texto : null)),
    // Las páginas, en orden. Sin repetidas.
    paginasUrls: z
      .array(z.url({ protocol: /^https$/ }).max(500))
      .max(MAXIMO_PAGINAS_NOTA)
      .refine((urls) => new Set(urls).size === urls.length),
  })
  .refine((nota) => nota.texto !== null || nota.paginasUrls.length > 0, {
    message: "sinContenido",
    path: ["texto"],
  });

export const LARGO_MAXIMO_TEXTO_NOTICIA = 500;

export const esquemaNoticia = z.object({
  titulo: z.string().trim().min(1).max(200),
  // Viene de <input type="date">: AAAA-MM-DD.
  fecha: z.iso.date(),
  // Texto corto opcional. Vacío se guarda como null. Se muestra como texto
  // de React, nunca como HTML.
  texto: z
    .string()
    .transform((texto) => texto.replace(/\r\n?/g, "\n").trim())
    .refine((texto) => texto.length <= LARGO_MAXIMO_TEXTO_NOTICIA)
    .transform((texto) => texto || null),
  link: esquemaLinkHttpsOpcional,
  imagenUrl: z.url({ protocol: /^https$/ }).max(500),
  destacada: z.boolean(),
});

// Formulario de Contacto. Todo se muestra como texto de React, nunca como HTML.
export const LARGO_MAXIMO_MENSAJE = 2000;
export const LARGO_MAXIMO_NOMBRE_CONTACTO = 80;
export const LARGO_MAXIMO_PAIS_CONTACTO = 60;
export const LARGO_MAXIMO_EMAIL = 254;

// Caracteres invisibles que cambian la dirección del texto: sirven para
// disfrazar lo que se ve en el panel.
const CARACTERES_DE_DIRECCION = /[\u202A-\u202E\u2066-\u2069]/u;
// Cualquier carácter de control, incluidos los saltos de línea.
const CARACTERES_DE_CONTROL = /\p{Cc}/u;
// Los de control salvo salto de línea y tabulación (para el mensaje).
const CONTROL_SALVO_SALTOS = /[^\P{Cc}\n\t]/u;

function textoDeUnaLinea(largoMaximo: number) {
  return z
    .string()
    .trim()
    .min(1)
    .max(largoMaximo)
    .refine((texto) => !CARACTERES_DE_CONTROL.test(texto) && !CARACTERES_DE_DIRECCION.test(texto));
}

export const esquemaMensaje = z.object({
  nombre: textoDeUnaLinea(LARGO_MAXIMO_NOMBRE_CONTACTO),
  apellido: textoDeUnaLinea(LARGO_MAXIMO_NOMBRE_CONTACTO),
  pais: textoDeUnaLinea(LARGO_MAXIMO_PAIS_CONTACTO),
  email: z.string().trim().max(LARGO_MAXIMO_EMAIL).pipe(z.email()),
  // Se permiten párrafos: los saltos de línea de Windows se pasan a "\n".
  texto: z
    .string()
    .transform((texto) => texto.replace(/\r\n?/g, "\n").trim())
    .refine((texto) => texto.length >= 1 && texto.length <= LARGO_MAXIMO_MENSAJE)
    .refine((texto) => !CONTROL_SALVO_SALTOS.test(texto) && !CARACTERES_DE_DIRECCION.test(texto)),
});

export type DatosMensaje = z.infer<typeof esquemaMensaje>;

// Temas de color del sitio. Los colores de cada uno están en globals.css.
export const esquemaTema = z.enum(["turquesa", "rojo", "naranja"]);

export type Tema = z.infer<typeof esquemaTema>;
