// Clases compartidas del panel, para que todos los campos, tarjetas y avisos
// se vean igual. Los botones están en boton.tsx.

// Tarjeta casi opaca: el fondo del túnel apenas se ve y el texto se lee bien.
export const estiloTarjeta = "rounded-sm border border-linea bg-superficie/95 shadow-tarjeta";

// Campo de texto, fecha, número o lista. Si el navegador lo marca como
// incompleto o mal escrito (después de tocarlo o al guardar), el borde se pone rojo.
export const estiloCampo =
  "min-h-12 w-full rounded-sm border border-linea-fuerte bg-superficie-alta px-3 text-base text-texto placeholder:text-apagado/70 transition-colors hover:border-acento/50 focus:border-acento user-invalid:border-peligro";

// Lo mismo para cuadros de texto largos.
export const estiloCuadroTexto = `${estiloCampo} py-2`;

// Nombre del campo, arriba del cuadro.
export const estiloEtiqueta = "flex flex-col gap-1.5 font-semibold";

// Texto de ayuda y "(opcional)": más chico y sin negrita.
export const estiloAyuda = "text-sm font-normal text-apagado";

// Grupo de campos (por ejemplo, "Links") con su título.
export const estiloGrupo = "flex flex-col gap-4 rounded-sm border border-linea-fuerte/70 p-4";
export const estiloTituloGrupo = "px-1 font-semibold";

// Aviso que pide atención sin ser un error (ámbar).
export const estiloAviso = "rounded-sm border border-amber-400/60 bg-amber-400/5 p-3 text-sm text-amber-200";
