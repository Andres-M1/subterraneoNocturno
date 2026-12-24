// Funciones de nombres de bandas, para el navegador y el servidor.

// Minúsculas, sin tildes y sin espacios de más: "  Mötley  Crüe " → "motley crue".
// Dos bandas con el mismo nombre normalizado cuentan como repetidas.
export function normalizarNombreBanda(nombre: string) {
  return nombre
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();
}

export const GRUPO_SIMBOLOS = "#";

// Letra del grupo de la lista A-Z. La Ñ tiene su propio grupo; los nombres
// que empiezan con número o símbolo van a "#".
export function letraDeGrupo(nombre: string) {
  const primera = nombre.trim().charAt(0).toUpperCase();
  if (primera === "Ñ") return "Ñ";
  const sinTilde = primera.normalize("NFD").replace(/\p{Diacritic}/gu, "");
  return /^[A-Z]$/.test(sinTilde) ? sinTilde : GRUPO_SIMBOLOS;
}

// Orden alfabético en español, sin distinguir mayúsculas ni tildes.
export function compararNombres(a: string, b: string) {
  return a.localeCompare(b, "es", { sensitivity: "base", numeric: true });
}

// Agrupa por letra: primero "#", después A-Z (con la Ñ después de la N).
export function agruparPorLetra<T extends { nombre: string }>(bandas: T[]) {
  const grupos = new Map<string, T[]>();
  for (const banda of [...bandas].sort((a, b) => compararNombres(a.nombre, b.nombre))) {
    const letra = letraDeGrupo(banda.nombre);
    grupos.set(letra, [...(grupos.get(letra) ?? []), banda]);
  }
  return [...grupos.entries()].sort(([a], [b]) =>
    a === GRUPO_SIMBOLOS ? -1 : b === GRUPO_SIMBOLOS ? 1 : compararNombres(a, b),
  );
}
