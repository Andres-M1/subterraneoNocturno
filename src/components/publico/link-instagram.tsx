import { LINKS_EXTERNOS } from "@/lib/sitio";
import { IconoInstagram } from "./icono-instagram";

// No se muestra mientras el link de Instagram esté vacío.
export function LinkInstagram() {
  if (!LINKS_EXTERNOS.instagram) return null;
  return (
    <a
      href={LINKS_EXTERNOS.instagram}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex min-h-11 items-center gap-3 text-sm uppercase tracking-[0.15em] text-apagado hover:text-texto"
    >
      <IconoInstagram />
      Instagram
    </a>
  );
}
