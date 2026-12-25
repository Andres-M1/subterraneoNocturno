# Instrucciones para Claude

- Comunicate siempre en español.
- Explicá los cambios que realizás y, antes de los importantes, qué vas a hacer.
- Utilizá nombres de variables descriptivos y seguí buenas prácticas.
- No modifiques código que no esté relacionado con la tarea.
- Mantené todo simple: nada de capas o librerías que no hagan falta.
- Confirmá antes de instalar dependencias nuevas.
- La seguridad es prioridad: ante la duda, elegí la opción más segura.
- No hagas commit hasta que yo pruebe. Nada pasa a main sin mi OK. El push lo hago yo.
- La base es la misma en local y en la web publicada: las migraciones solo agregan cosas, y me mostrás el SQL antes de aplicarlas.

# Proyecto: Subterráneo Nocturno

Fanzine de rock: números (PDF en Google Drive), agenda de recitales y bandas.
Un único admin carga el contenido; el público solo lee.
El panel lo usa una persona sin conocimientos técnicos: textos simples y sin pasos raros.

## Stack
- Next.js (App Router) + TypeScript, Tailwind CSS 4
- Postgres en Neon + Prisma (cliente generado en src/generated)
- Vercel Blob para las imágenes; los PDF viven en Google Drive
- Zod, login admin propio, deploy en Vercel

## Estructura
```
src/
  app/
    (publico)/            # Sitio: inicio, numeros, agenda, bandas, resenas, ilustradores, notas, sobre, contacto
    admin/(panel)/        # Panel: números, agenda, bandas, reseñas, ilustradores, notas (cada página verifica la sesión)
    admin/login/          # Login
    api/subida/           # Permiso para subir una imagen a Blob
  components/publico/, components/admin/
    publico/imagen-ampliable.tsx  # Visor único de imágenes (Agenda, Reseñas y Notas)
    publico/lista-alfabetica.tsx  # Lista A-Z con buscador (Bandas e Ilustradores)
  lib/
    sitio.ts              # Menú, lema y links externos del sitio
    validaciones.ts       # Esquemas de Zod
    archivos.ts, imagen-navegador.ts, blob.ts  # Reglas, achicado y verificación de imágenes
    texto-nota.ts         # Formato del texto de las notas (sin HTML)
    pdf-navegador.ts      # PDF → imágenes en el navegador del panel (pdf.js, carga diferida)
    db.ts, auth.ts
  proxy.ts                # Primera barrera para /admin
scripts/copiar-pdfjs.mjs  # Copia worker y decodificadores de pdf.js a public/pdfjs (postinstall)
prisma/schema.prisma
docs/referencia-estilo.jpeg
```

## Datos
- `Numero`: titulo, numero, fecha, descripcion, portadaUrl, linkCarpetaDrive (PDF o carpeta de Drive; obligatorio en el formulario, opcional en la base), linkFlipbook (opcional, FlipHTML5).
- `Recital`: titulo, fecha, hora y linkEntradas opcionales, lugar, ciudad, flyerUrl. Próximo o anterior se calcula con la fecha de hoy en Argentina.
- `Banda`: nombre (único según nombreNormalizado), imagenUrl, pais, genero, descripcion y links opcionales (Instagram, Bandcamp, Spotify, YouTube, sitio web).
- `Ilustrador`: como Banda, sin género y con links opcionales a Instagram y sitio web. Sección "El Arte Ilustrado del Metal" (en el menú, "Arte Ilustrado").
- `Nota`: titulo, fecha, autor opcional, de un ilustrador o de una banda (nunca de los dos: CHECK en la base). Texto opcional y hasta 12 páginas en imágenes (paginasUrls, en orden); al menos una de las dos cosas. Si se borra el dueño, la nota queda sin dueño (ON DELETE SET NULL): se sigue viendo y el panel la marca para reasignarla.
  - Texto: línea vacía entre párrafos, "## " subtítulo, **negrita**. Se muestra con elementos de React, nunca como HTML.
  - Páginas: se achican a 2800 px como las reseñas. Un PDF se convierte en imágenes en el navegador con pdf.js, sin WebAssembly (decodificadores JPEG 2000 y JBIG2 en JavaScript común), así no hace falta abrir la CSP. Las páginas en blanco se marcan para revisarlas.
  - Conversión de PDF en el panel: pdf.js se descarga recién al elegir un PDF (import dinámico); el visitante nunca lo baja. Al servidor no llega el PDF, solo las imágenes, que se verifican como cualquier otra. El admin ve las páginas convertidas antes de guardar; si una falla, se le sugiere subirla como captura.
- `Resena`: banda, disco, anio (de 1900 al año que viene), pais e imagenUrl, todos obligatorios. Sin campo de texto: la reseña viene en la imagen, que se achica a 2800 px para que la letra chica se lea. La banda es texto libre: si coincide con una de Bandas (mismo nombre normalizado), el sitio enlaza a su página. Las últimas cargadas van primero.

## Diseño
- Negro, gris y rojo, según docs/referencia-estilo.jpeg. Títulos en Anton, textos en JetBrains Mono.
- Colores, letras y sombras centralizados en src/app/globals.css.
- Todo tiene que andar en celular y computadora.
- Las secciones sin contenido no se muestran en el inicio.
- Imágenes ampliadas: un solo visor (imagen-ampliable.tsx) para Agenda, Reseñas y Notas. Pantalla completa sobre negro; zoom con doble toque, pellizco, clic o + y −; con zoom se mueve arrastrando y usa la versión de mejor calidad.

## Seguridad (prioridad máxima)
- Contraseña del admin como hash (bcrypt); sesión en cookie firmada httpOnly, secure, sameSite=strict, con expiración; límite de intentos de login.
- Verificar la sesión en CADA página, ruta de API y server action del panel, no solo en proxy.ts.
- Validar todo lo que entra con Zod. Usar siempre Prisma, nunca SQL armado a mano.
- Imágenes: solo JPG, PNG o WebP. Se achican en el navegador antes de subirlas; el servidor chequea tipo real y tamaño máximo. Al borrar o cambiar una, se borra la anterior de Blob.
- Links externos: validar el host exacto de cada sitio (Drive, FlipHTML5, Instagram, etc.) y exigir https.
- Secretos solo en variables de entorno; .env.local en .gitignore.
- Headers de seguridad en next.config (CSP, X-Frame-Options, etc.).
- Dependencias actualizadas, revisadas con npm audit.
- Mensajes de error genéricos al público, sin detalles internos.

## Pendientes
- Limpiar de Blob las imágenes que quedan sueltas cuando se abandona un formulario sin guardar.
- Probar el panel desde el celular cuando esté publicado (por http en la red local no se puede entrar: la cookie de sesión es secure).

## Variables de entorno
- SUBTERRANEO_DB_DATABASE_URL: conexión de la app (con pooler)
- SUBTERRANEO_DB_DATABASE_URL_UNPOOLED: conexión directa, solo para migraciones
- BLOB_READ_WRITE_TOKEN, ADMIN_USER, ADMIN_PASSWORD_HASH, SESSION_SECRET
