import { cache } from "react";
import { esAdmin } from "@/lib/auth";
import { contarMensajesNoLeidos } from "@/lib/mensajes";

// El layout muestra el contador en varios lugares (barra lateral, menú y
// botón "Menú" del celular): así se consulta la base una sola vez por pedido.
const contarUnaVez = cache(contarMensajesNoLeidos);

type Props = {
  // Texto para el lector de pantalla después del número.
  textoOculto?: string;
  className?: string;
};

// Cantidad de mensajes sin leer. Si no hay, no muestra nada.
export async function ContadorMensajes({ textoOculto = " sin leer", className = "" }: Props) {
  // Verifica la sesión por su cuenta, como todo el panel.
  if (!(await esAdmin())) return null;
  let cantidad = 0;
  try {
    cantidad = await contarUnaVez();
  } catch (error) {
    // Si falla, el panel sigue andando sin el número.
    console.error("Error al contar los mensajes sin leer:", error);
    return null;
  }
  if (cantidad === 0) return null;

  return (
    <span
      className={`inline-flex min-w-6 items-center justify-center rounded-full bg-acento px-1.5 text-xs font-bold tracking-normal text-sobre-acento ${className}`}
    >
      {cantidad}
      <span className="sr-only">{textoOculto}</span>
    </span>
  );
}
