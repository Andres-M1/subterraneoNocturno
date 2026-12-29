// La fecha se guarda como medianoche UTC: se formatea en UTC para que
// no se corra al día anterior en la hora de Argentina.
const formatoFechaLarga = new Intl.DateTimeFormat("es-AR", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});

const formatoMesYAnio = new Intl.DateTimeFormat("es-AR", {
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});

export function fechaLarga(fecha: Date) {
  return formatoFechaLarga.format(fecha);
}

export function mesYAnio(fecha: Date) {
  return formatoMesYAnio.format(fecha);
}

export function anioDePublicacion(fecha: Date) {
  return fecha.getUTCFullYear();
}

const ZONA_ARGENTINA = "America/Argentina/Buenos_Aires";

const formatoFechaYHora = new Intl.DateTimeFormat("es-AR", {
  day: "numeric",
  month: "long",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
  timeZone: ZONA_ARGENTINA,
});

// Momento exacto (por ejemplo, cuándo llegó un mensaje), en la hora de Argentina.
export function fechaYHoraArgentina(fecha: Date) {
  return formatoFechaYHora.format(fecha);
}

// Fecha de hoy en Argentina como "AAAA-MM-DD" ("en-CA" da ese formato).
export function hoyEnArgentina(ahora = new Date()) {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: ZONA_ARGENTINA,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(ahora);
}

// "AAAA-MM-DD" de una fecha guardada como medianoche UTC.
export function fechaIso(fecha: Date) {
  return fecha.toISOString().slice(0, 10);
}

const formatoDiaSemana = new Intl.DateTimeFormat("es-AR", { weekday: "short", timeZone: "UTC" });
const formatoDiaMes = new Intl.DateTimeFormat("es-AR", {
  day: "numeric",
  month: "long",
  timeZone: "UTC",
});

// Partes de la fecha de un recital, por ejemplo { diaSemana: "sáb", diaMes: "31 de mayo", anio: 2026 }.
export function partesDeFechaRecital(fecha: Date) {
  return {
    diaSemana: formatoDiaSemana.format(fecha).replace(".", ""),
    diaMes: formatoDiaMes.format(fecha),
    anio: fecha.getUTCFullYear(),
  };
}
