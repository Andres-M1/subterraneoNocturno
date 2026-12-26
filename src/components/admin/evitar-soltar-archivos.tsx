"use client";

import { useEffect } from "react";

// Si alguien suelta un archivo fuera de un recuadro para elegir archivos, el
// navegador lo abriría en la pestaña y se perdería lo escrito en el formulario.
// Esto lo evita en todo el panel. Solo toca lo que trae archivos: arrastrar
// texto dentro de un campo sigue funcionando igual.
export function EvitarSoltarArchivos() {
  useEffect(() => {
    function traeArchivos(evento: DragEvent) {
      return Array.from(evento.dataTransfer?.types ?? []).includes("Files");
    }
    function alArrastrar(evento: DragEvent) {
      if (!traeArchivos(evento) || evento.defaultPrevented) return;
      evento.preventDefault();
      // Muestra que ahí no se puede soltar.
      if (evento.dataTransfer) evento.dataTransfer.dropEffect = "none";
    }
    function alSoltar(evento: DragEvent) {
      if (traeArchivos(evento)) evento.preventDefault();
    }

    window.addEventListener("dragover", alArrastrar);
    window.addEventListener("drop", alSoltar);
    return () => {
      window.removeEventListener("dragover", alArrastrar);
      window.removeEventListener("drop", alSoltar);
    };
  }, []);

  return null;
}
