"use client";

import { useEffect } from "react";
import { marcarLeido } from "@/app/admin/(panel)/mensajes/acciones";

// Marca el mensaje como leído cuando se abre en pantalla. Se hace acá, y no
// al armar la página en el servidor, porque Next precarga los links de la
// lista y marcaría mensajes que nadie abrió.
export function MarcarLeidoAlAbrir({ id }: { id: string }) {
  useEffect(() => {
    void marcarLeido(id);
  }, [id]);
  return null;
}
