// Clases compartidas de la parte pública, para que todos los botones,
// tarjetas y etiquetas se vean igual.

const baseBoton =
  "inline-flex min-h-12 items-center justify-center gap-3 rounded-sm px-6 text-sm font-bold uppercase tracking-[0.15em] transition";

// Botón principal: color de acento sólido, con el texto que mejor se lee encima.
export const estiloBotonPrincipal = `${baseBoton} bg-acento text-sobre-acento shadow-boton hover:bg-acento-hover hover:brightness-(--tema-brillo-hover)`;

// Botón secundario: solo borde del color de acento. Lleva <FlechaAcento />.
export const estiloBotonSecundario = `${baseBoton} border border-acento/70 bg-fondo/40 text-texto hover:border-acento hover:text-acento-texto`;

// Tarjeta con profundidad: gris muy oscuro sobre negro, borde fino y sombra.
export const estiloTarjeta = "rounded-sm border border-linea bg-superficie shadow-tarjeta";

// Etiqueta chica en el color de acento, como "Último número".
export const estiloEtiqueta = "text-xs font-bold uppercase tracking-[0.25em] text-acento-texto";

// Etiquetas con borde, para número y fecha.
const baseChip =
  "inline-flex min-h-8 items-center rounded-sm border bg-superficie px-3 text-xs uppercase tracking-[0.15em]";
export const estiloChip = `${baseChip} border-linea-fuerte text-texto`;
export const estiloChipAcento = `${baseChip} border-acento/70 font-bold text-acento-texto`;
