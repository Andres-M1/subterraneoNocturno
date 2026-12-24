// Clases compartidas de la parte pública, para que todos los botones,
// tarjetas y etiquetas se vean igual.

const baseBoton =
  "inline-flex min-h-12 items-center justify-center gap-3 rounded-sm px-6 text-sm font-bold uppercase tracking-[0.15em] transition";

// Botón principal: degradado de rojo oscuro a rojo, texto hueso (~5:1).
export const estiloBotonPrincipal = `${baseBoton} bg-linear-to-r from-rojo-profundo to-rojo-boton text-texto shadow-[0_8px_20px_-10px_rgb(227_35_27/0.6)] hover:brightness-110`;

// Botón secundario: solo borde. Lleva <FlechaRoja />.
export const estiloBotonSecundario = `${baseBoton} border border-linea-fuerte bg-fondo/40 text-texto hover:border-acento`;

// Tarjeta con profundidad: gris muy oscuro sobre negro, borde fino y sombra.
export const estiloTarjeta = "rounded-sm border border-linea bg-superficie shadow-tarjeta";

// Etiqueta chica en rojo, como "Último número".
export const estiloEtiqueta = "text-xs font-bold uppercase tracking-[0.25em] text-acento-texto";

// Etiquetas con borde, para número y fecha.
const baseChip =
  "inline-flex min-h-8 items-center rounded-sm border bg-superficie px-3 text-xs uppercase tracking-[0.15em]";
export const estiloChip = `${baseChip} border-linea-fuerte text-texto`;
export const estiloChipAcento = `${baseChip} border-acento/70 font-bold text-acento-texto`;
