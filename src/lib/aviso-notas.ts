// Texto del aviso al borrar un ilustrador o una banda que tiene notas.
// Las notas no se borran: quedan sin dueño para reasignarlas desde Notas.
export function avisoNotasAlBorrar(cantidadNotas: number) {
  if (cantidadNotas === 0) return "";
  if (cantidadNotas === 1) {
    return " Tiene 1 nota: no se borra, queda sin dueño y la podés asignar a otro desde Notas.";
  }
  return ` Tiene ${cantidadNotas} notas: no se borran, quedan sin dueño y las podés asignar a otro desde Notas.`;
}
