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
