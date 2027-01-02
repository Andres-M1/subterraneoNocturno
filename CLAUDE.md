# Instrucciones para Claude

- Comunicate siempre en español.
- Explicá los cambios que realizás y, antes de los importantes, qué vas a hacer.
- Utilizá nombres de variables descriptivos y seguí buenas prácticas.
- No modifiques código que no esté relacionado con la tarea.
- Mantené todo simple: nada de capas o librerías que no hagan falta.
- Confirmá antes de instalar dependencias nuevas.
- La seguridad es prioridad: ante la duda, elegí la opción más segura.
- No hagas commit hasta que yo pruebe. Nada pasa a main sin mi OK. El push lo hago yo.
- Local usa una base de PRUEBA (.env.local, host ep-wild-dream-blys8w0l), separada de la real de la web publicada (ep-falling-sun-blljfyyk). No usar .env.produccion ni tocar la base real sin mi OK.
- Las migraciones solo agregan cosas, y me mostrás el SQL antes de aplicarlas. Antes de cada una, comprobar el host de SUBTERRANEO_DB_DATABASE_URL_UNPOOLED (mostrando solo el host). Van primero a la de prueba; a la real, antes de publicar el código que las necesita.
- Local usa también un Blob de PRUEBA (subterraneo-pruebas, store 2cgiNr7UMB1wht7q), separado del de la web publicada (subterraneo-archivos, store kzumdgwpg68nlbgm). Ya no se comparten imágenes: lo que se sube, cambia o borra en local no toca la web. Del Blob de la web solo se puede leer, por su dirección pública. Si se copia contenido de la base real a la de prueba, copiar también sus imágenes al Blob de prueba y cambiar su dirección.
- No usar `vercel env pull` sobre .env.local: volvería a poner la base y el Blob reales. En .env.local van solo los datos de prueba, sin variables de la base real.

# Proyecto: Subterráneo Nocturno

Fanzine de rock: números (PDF en Google Drive), agenda de recitales y bandas.
Un único admin carga el contenido; el público solo lee.
El panel lo usa una persona sin conocimientos técnicos: textos simples y sin pasos raros.

## Stack
- Next.js (App Router) + TypeScript, Tailwind CSS 4
- Postgres en Neon + Prisma (cliente generado en src/generated)
- Vercel Blob para las imágenes; los PDF viven en Google Drive
- Zod, login admin propio, deploy en Vercel
- Tests: Vitest (reglas) y Playwright con Chromium (navegador)

## Estructura
```
src/
  app/
    (publico)/            # Sitio: inicio, numeros, agenda, noticias, bandas, resenas, ilustradores, notas, sobre, contacto
    admin/(panel)/        # Panel: mensajes, números, agenda, noticias, bandas, reseñas, ilustradores, notas, apariencia (cada página verifica la sesión)
    admin/login/          # Login
    not-found.tsx         # "No encontrado" de direcciones que no existen; (publico)/not-found.tsx, el de notFound()
    api/subida/           # Permiso para subir una imagen a Blob
  components/publico/, components/admin/
    publico/imagen-ampliable.tsx  # Visor único de imágenes (Agenda, Reseñas, Notas y Noticias)
    publico/lista-alfabetica.tsx  # Lista A-Z con buscador (Bandas e Ilustradores)
    publico/carrusel-agenda.tsx   # Carrusel de la Agenda del inicio (sin librerías)
    publico/tema-actual.tsx       # Comparte el tema con el logo (useTema)
    admin/selector-tema.tsx       # Las tres tarjetas de Apariencia
  lib/
    sitio.ts              # Menú, lema y links externos del sitio
    validaciones.ts       # Esquemas de Zod
    archivos.ts, imagen-navegador.ts, blob.ts  # Reglas, achicado y verificación de imágenes
    texto-nota.ts         # Formato del texto de las notas (sin HTML)
    noticias.ts           # Noticias y elegirNoticiasInicio (las 3 del inicio; la usa también el panel)
    mensajes.ts           # Guardado de los mensajes de Contacto (separado, para sumar después el aviso por mail)
    tema.ts               # Lee el tema con caché (obtenerTema); si la base falla, Turquesa
    imagenes-tema.ts      # Logo, túnel e ícono de la pestaña de cada tema
    limite-login.ts       # Límite de intentos: login (clave = ip) y Contacto (claves "contacto:<ip>" y "contacto:total")
    pdf-navegador.ts      # PDF → imágenes en el navegador del panel (pdf.js, carga diferida)
    existe-registro.ts    # Lo usa proxy.ts: Next manda el 200 antes de que la página llegue a notFound()
    db.ts, auth.ts
  proxy.ts                # Primera barrera para /admin y 404 de los registros borrados
tests/reglas/             # Vitest: validaciones, fechas, textos, sesión y protecciones. Sin base ni internet
tests/web/                # Playwright: secciones, acceso, agenda y contacto
  apoyo/entorno.ts        # Credenciales inventadas y comprobación de las protecciones
  apoyo/arranque.ts       # Comprueba, limpia, hace el build, abre el sitio en el 3100 y limpia al final
  apoyo/base.ts           # Única puerta de los tests a la base (comprueba el host en cada uso)
.github/workflows/tests.yml  # Corre los tests en GitHub al subir a la rama test
scripts/copiar-pdfjs.mjs  # Copia worker y decodificadores de pdf.js a public/pdfjs (postinstall)
scripts/respaldo.mjs, respaldo-reglas.mjs  # Copia de la web publicada (npm run respaldo)
prisma/schema.prisma
docs/referencia-inicio-turquesa.jpeg  # Referencia de diseño actual (referencia-estilo.jpeg es la anterior, en rojo)
```

## Comandos
- `npm run dev`: desarrollo. `npm run build`: build de producción.
- `npm run credenciales -- --guardar`: usuario y contraseña nuevos en .env.local (en Vercel se cargan a mano, y después se vuelve a publicar).
- `npx prisma migrate deploy`: aplica las migraciones a la base de .env.local, que es la de prueba. Solo con mi OK al SQL y después de comprobar el host. No usar `migrate dev` ni `migrate reset`: pueden borrar datos.

- `npm run respaldo`: copia de la web publicada en esta compu (ver Respaldos).
- `npm test`: reglas (segundos). `npm run test:web`: navegador (un par de minutos). `npm run test:todo`: los dos. `npm run build` no los corre.
- Chromium de los tests, en una computadora nueva: `npx playwright install chromium`.

## Tests
- Correr `npm run test:todo` después de cada cambio. Si un test encuentra un error del sitio, mostrármelo: no arreglarlo sin avisar ni cambiar el test para que pase.
- Los del navegador usan solo la base de PRUEBA y nunca la web publicada. Antes del build y antes de abrir el servidor se comprueban todas las protecciones; si falta una, cortan.
- Blob: token falso con el id del store de PRUEBA (si es el de la web, cortan), BLOB_STORE_ID vacío, VERCEL_OIDC_TOKEN inventado y la API a un puerto cerrado. Hacen falta todas: la librería usa OIDC + BLOB_STORE_ID antes que el token. El resto de .env.local llega vacío al servidor, salvo la dirección de la base.
- No probar subir imágenes ni borrar desde el panel.
- Lo que crean lleva "[TEST]" al comienzo del título o nombre (en las reseñas, de la banda), y se borra al empezar y al terminar: no usar esa marca en contenido propio. Un dato nuevo se crea y se limpia en apoyo/base.ts.
- Antes del build se crean una noticia, una banda, una reseña, un ilustrador y una nota "[TEST]", para probar todas las páginas de detalle (en celular, a 320, 360 y 412 px). La de un número usa el que haya en la base de prueba: tiene que haber al menos uno.
- Las imágenes de prueba son direcciones inventadas ("prueba-inexistente"): su 404 es el único error que se tolera.
- Además del ancho de la página, se controla que ningún texto, imagen o botón quede cortado: .fondo-gastado recorta lo que sobresale, y el ancho solo no lo mostraría.
- `npm run test:web` reemplaza el build local (.next): antes de `npm start`, volver a correr `npm run build`.
- GitHub Actions (.github/workflows/tests.yml): corre TypeScript y `test:todo` en cada push a test, o a mano (el botón aparece cuando el archivo está también en main). De a una corrida por vez, sin cancelar la que está en marcha, para que llegue a borrar los [TEST].
  - **No correr `test:web` ni `test:todo` en la compu mientras corre en GitHub**: comparten la base de prueba, y una corrida borraría los [TEST] de la otra.
  - Único secreto: SUBTERRANEO_TEST_DATABASE_URL, la dirección de la base de PRUEBA. Con él se crea .env.local durante la corrida, con un token de Blob inventado (lleva el id del store de prueba, que es público). No agregar otros secretos, ni el token real de Blob, ni nada de la base real.
  - El repo es público: nunca usar pull_request ni pull_request_target, ni subir reportes, capturas o trazas. El resultado se lee en el registro, que no tiene que mostrar secretos.
  - Permisos: solo contents: read. Acciones oficiales, fijadas por su commit completo.

## Respaldos
- `npm run respaldo` copia la base REAL y las imágenes de la web en ~/respaldos/subterraneo-nocturno/<fecha_hora>/. **Lo corre el usuario: Claude no, salvo que se lo pida.** Nunca borra ni pisa respaldos.
- Nunca dentro del proyecto: el repo es público y los mensajes de Contacto tienen datos personales. Carpetas 700 y archivos 600, sin cifrar.
- Solo lectura: una única transacción READ ONLY. La dirección sale de .env.produccion, que lee solo este script, y el host tiene que ser ep-falling-sun-blljfyyk. Las imágenes se bajan por su dirección pública, sin token. Los errores nunca muestran el mensaje original.
- Única excepción a "siempre Prisma": usa `pg`, para incluir también las tablas que el schema no conozca. `pg` y `sharp` van en devDependencies con la versión que traen Prisma y Next: actualizarlas juntas.
- Contenido: datos/<Tabla>.jsonl (una fila por línea, con el texto exacto de Postgres: no pasarlo por JSON.parse para guardarlo), imagenes/, imagenes.json (dirección → archivo) y respaldo.json (columnas y tipos, cantidades, última migración, avisos). Sin IntentoLogin.
- Las imágenes se buscan en las columnas terminadas en `Url` o `Urls`: nombrar así las nuevas. Un link que no es de nuestro Blob es solo un aviso.
- La carpeta nace con `_INCOMPLETA` y pierde la marca solo si todo se comprobó: una con la marca no sirve como copia.
- No incluye los PDF de Drive ni las variables de Vercel. Pendiente: el comando para restaurar.

## Datos
- `Numero`: titulo, numero, fecha, descripcion, portadaUrl, linkCarpetaDrive (PDF o carpeta de Drive; obligatorio en el formulario, opcional en la base), linkFlipbook (opcional, FlipHTML5).
- `Recital`: titulo, fecha, hora y linkEntradas opcionales, lugar, ciudad, flyerUrl. Para pagar por transferencia, aliasTransferencia (alias de 6 a 20 caracteres, o CBU/CVU de 22 números) y titularTransferencia (hasta 100; no va sin alias), opcionales. contactoComprobante (opcional, texto libre de hasta 100; tampoco va sin alias): a quién mandar el comprobante. Al guardarlo se quitan los caracteres invisibles y los saltos de línea pasan a espacio; en la tarjeta, si es solamente un "@usuario" válido es un link a Instagram, y si no, texto común. Se puede cargar el link, el alias, los dos o ninguno. En la tarjeta de la Agenda, con botón "Copiar alias" y solo si el recital no pasó; el carrusel del inicio no los muestra. Próximo o anterior se calcula con la fecha de hoy en Argentina.
- `Banda`: nombre (único según nombreNormalizado), imagenUrl, pais, genero, descripcion y links opcionales (Instagram, Bandcamp, Spotify, YouTube, sitio web).
- `Ilustrador`: como Banda, sin género y con links opcionales a Instagram y sitio web. Sección "El Arte Ilustrado del Metal" (en el menú, "Arte Ilustrado").
- `Nota`: titulo, fecha, autor opcional, de un ilustrador o de una banda (nunca de los dos: CHECK en la base). Texto opcional y hasta 12 páginas en imágenes (paginasUrls, en orden); al menos una de las dos cosas. Si se borra el dueño, la nota queda sin dueño (ON DELETE SET NULL): se sigue viendo y el panel la marca para reasignarla.
  - Texto: línea vacía entre párrafos, "## " subtítulo, **negrita**. Se muestra con elementos de React, nunca como HTML.
  - Páginas: se achican a 2800 px como las reseñas. Un PDF se convierte en imágenes en el navegador con pdf.js, sin WebAssembly (decodificadores JPEG 2000 y JBIG2 en JavaScript común), así no hace falta abrir la CSP. Las páginas en blanco se marcan para revisarlas.
  - Conversión de PDF en el panel: pdf.js se descarga recién al elegir un PDF (import dinámico); el visitante nunca lo baja. Al servidor no llega el PDF, solo las imágenes, que se verifican como cualquier otra. El admin ve las páginas convertidas antes de guardar; si una falla, se le sugiere subirla como captura.
- `Noticia`: imagenUrl, titulo y fecha obligatorios (hoy por defecto en el formulario); texto corto (hasta 500) y link https opcionales; destacada (sí/no, por defecto no), que también se cambia desde la lista del panel. Las más nuevas primero (fecha y orden de carga). El panel marca "En el inicio" las que se muestran y avisa si hay más de 3 destacadas. La imagen se achica a 2800 px y se ve con el visor con zoom.
- `Mensaje` (formulario de Contacto): nombre, apellido, pais, email y texto (hasta 2000, con saltos de línea), todos obligatorios; leido (por defecto no). Spam: campo trampa `sitio_web` (si viene completo, se responde "enviado" sin guardar), 5 mensajes por hora por visitante y 100 por día entre todos (lo que rechaza el primero no gasta el segundo), en la tabla IntentoLogin con otras claves (no se cruzan con el login). En el panel: los más nuevos primero, los no leídos resaltados y contados en el menú; queda leído al abrirlo en pantalla (no al armar la página, por la precarga de links). Se muestra siempre como texto. Pendiente: aviso por mail.
- `Apariencia`: una sola fila (id = 1, CHECK en la base) con el tema de color, "turquesa", "rojo" o "naranja" (texto en la base, validado con Zod: sumar un tema no lleva migración). Sin fila, Turquesa. La caché se refresca al cambiarlo desde el panel; local y la web tienen cada una su base y su caché, así que el tema de la web publicada se cambia desde el panel de la web, no desde local.
- `Resena`: banda, disco, anio (de 1900 al año que viene), pais e imagenUrl, todos obligatorios. Sin campo de texto: la reseña viene en la imagen, que se achica a 2800 px para que la letra chica se lea. La banda es texto libre: si coincide con una de Bandas (mismo nombre normalizado), el sitio enlaza a su página. Las últimas cargadas van primero.

## Diseño
- Referencia: docs/referencia-inicio-turquesa.jpeg (no se copian sus fotos, logos ni textos). Títulos en Anton, textos en JetBrains Mono.
- Tres temas de color, elegidos en Panel → Apariencia: Turquesa (por defecto), Rojo y negro, y Naranja y negro. Valen para el sitio, el panel y el login; cambian solo los colores, el logo, el túnel y el ícono de la pestaña. El servidor pone `data-tema` en <html>, así no hay parpadeo.
- Colores, letras y sombras centralizados en src/app/globals.css, con variables `--tema-*` por tema. Nunca escribir un color a mano en un componente: usar las clases (`acento`, `acento-texto` para texto chico, `sobre-acento` para texto sobre el acento, `peligro`, `aviso`…). El texto cumple 4,5:1 o más en los tres temas.
  - Turquesa: fondo negro verdoso, textos claros y acento turquesa; `peligro` en rojo y avisos en ámbar.
  - Rojo y negro: fondo negro neutro, textos color hueso y acento rojo; `peligro` en ámbar (el rojo es de los botones comunes) y avisos en hueso.
  - Naranja y negro: fondo negro cálido, textos color hueso y acento naranja ámbar; `peligro` en rosa fuerte (el ámbar y el rojo se confundirían con el naranja) y avisos en hueso.
- `peligro` es solo para errores y botones de borrar, siempre con un texto claro.
- Botón principal: acento sólido (texto oscuro en Turquesa y Naranja, blanco en Rojo). Secundarios: solo borde de acento. Panel: los mismos colores.
- Fotos, portadas y flyers con sus colores originales: sin filtros ni mezclas.
- Estilo con moderación y liviano: bordes finos y un poco gastados, papel gastado (ruido SVG de 1 KB), cintas (`.cinta`) y un símbolo SVG propio (simbolo-ritual.tsx). Nada de `blur` pesado.
- Logo: public/logo-turquesa.png, logo-rojo.png y logo-naranja.png, según el tema (barra lateral, menú del celular y login). En el encabezado del celular va el nombre en letras, porque el logo chico no se lee. Ícono de la pestaña: la calavera del subte en el color del tema (public/icono-<tema>.ico y .png); lo pone generateMetadata en src/app/layout.tsx. No poner icon.png ni favicon.ico en src/app: Next los agregaría siempre. public/favicon.ico es una copia fija en turquesa, sin enlazar, para quien pide esa dirección directamente.
- Fondo: public/fondo-1.webp (fondo-1-rojo.webp y fondo-1-naranja.webp en los otros temas), la única imagen decorativa. El visitante baja solo la del tema en uso. Va detrás del último número, oscurecida del lado del texto, y muy tenue y fija detrás de todo el sitio solo en computadora (el celular no la baja). El panel no la lleva.
- `.fondo-gastado` (marco del sitio, el panel y el login) lleva `overflow-x: clip` para que lo decorativo que sobresale, como `.resplandor`, no ensanche la página. No cambiarlo por `hidden`: rompería el encabezado fijo del celular.
- Barras de desplazamiento finas, oscuras y con el acento tenue en todo el sitio (globals.css); solo aparecen si el contenido no entra.
- Barra lateral fija de cerca del 20 % (`--ancho-barra`) en computadora; en pantallas bajas (`pantalla-baja`, hasta 56rem de alto) se achican el logo y los espacios; en el celular, el mismo contenido en un panel que se desliza. Lleva logo, menú con íconos, Instagram (solo si el link está cargado) y un link chico "Admin".
- Inicio: el último número de protagonista (portada a la izquierda, hasta el 60 % del ancho: si es horizontal, el texto va abajo y se ve el subte a la derecha; si es vertical, el texto va al lado) y al lado la Agenda en carrusel: un flyer grande por vez con sus datos debajo, desde el más próximo; solo recitales vigentes (el del día hasta que termina el día en Argentina). Flechas en círculo oscuro con borde turquesa (vuelven al primero), deslizar el dedo (sin abrir el link; lo vertical sigue desplazando la página) y teclado; indicador "1 / 5" con botón de pausa y reproducir. Avanza solo cada 4 s; se pausa con el mouse encima, con el foco del teclado adentro, con el dedo apoyado y si la pestaña o el carrusel no se ven. Si la persona lo maneja, deja de avanzar solo (el botón lo vuelve a encender). El lector de pantalla anuncia solo los cambios de la persona. Con uno solo, sin flechas, indicador ni avance. Sin saltos de altura (todos apilados en la misma celda); los ocultos no se enfocan ni se leen, y su flyer se descarga al mostrarse. Con "reducir movimiento", sin animación y sin avance automático. Últimas ediciones (4 portadas en una fila) y Sobre el zine van a todo el ancho. Abajo, bloques chicos con hasta 4 miniaturas y "Ver todas": últimas ediciones, reseñas, bandas, Arte Ilustrado y Sobre el zine. "Notas recientes" y "Noticias destacadas" (3: primero las destacadas, de más nueva a más vieja, y se completa con las últimas) van en una fila propia: media fila cada una en computadora, con el mismo alto; en el celular, una debajo de la otra; si falta una, la otra ocupa todo el ancho. Con un solo elemento, imagen grande a un lado y datos al otro; con dos, ocupan todo el ancho. Un bloque sin contenido no aparece y los demás se estiran (flex-wrap) para no dejar huecos. Pie de una sola línea.
- No van en el inicio: frase del día, suscripción por email, pared de afiches ni buscador general.
- /notas: lista de todas las notas, fuera del menú (se llega desde el inicio).
- Todo tiene que andar en celular y computadora.
- Imágenes ampliadas: un solo visor (imagen-ampliable.tsx) para Agenda, Reseñas, Notas y Noticias. Pantalla completa sobre negro; zoom con doble toque, pellizco, clic o + y −; con zoom se mueve arrastrando y usa la versión de mejor calidad.

## Seguridad (prioridad máxima)
- Login con botón de ojo para mostrar la contraseña: arranca oculta y se oculta al enviar. Anda apenas se ve, antes de que cargue React, con un script chico en la página (formulario-login.tsx); no le saca el foco al campo ni mueve el cursor.
- Contraseña del admin de 16 caracteres o más, guardada como hash (bcrypt); sesión en cookie firmada httpOnly, secure, sameSite=strict, con expiración; límite de intentos de login.
- Verificar la sesión en CADA página, ruta de API y server action del panel, no solo en proxy.ts.
- Validar todo lo que entra con Zod. Usar siempre Prisma, nunca SQL armado a mano.
- Imágenes: solo JPG, PNG o WebP. Se achican en el navegador antes de subirlas; el servidor chequea tipo real y tamaño máximo. Al borrar o cambiar una, se borra la anterior de Blob.
- Links externos: siempre https, y el host exacto cuando el sitio es conocido (Drive, FlipHTML5, Instagram, etc.). Entradas, noticias y sitio web aceptan cualquier https.
- Optimizador de imágenes (next.config): solo el host de nuestro Blob y sin parámetros. Sin BLOB_READ_WRITE_TOKEN, el build falla a propósito.
- Secretos solo en variables de entorno; .env.local en .gitignore.
- Headers de seguridad en next.config (CSP, X-Frame-Options, etc.); /admin lleva noindex.
- Dependencias actualizadas, revisadas con npm audit.
- Mensajes de error genéricos al público, sin detalles internos.

## Pendientes
- Limpiar de Blob las imágenes que quedan sueltas cuando se abandona un formulario sin guardar.
- Probar el panel desde el celular cuando esté publicado (por http en la red local no se puede entrar: la cookie de sesión es secure).
- Opcional: que "Cerrar sesión" anule la sesión en el servidor (tabla de sesiones, lleva migración). Hoy borra la cookie de ese navegador; una copia serviría hasta 8 horas. Cambiar la contraseña ya cierra todas las sesiones.

## Variables de entorno
- SUBTERRANEO_DB_DATABASE_URL: conexión de la app (con pooler)
- SUBTERRANEO_DB_DATABASE_URL_UNPOOLED: conexión directa, solo para migraciones
- BLOB_READ_WRITE_TOKEN, ADMIN_USER, ADMIN_PASSWORD_HASH, SESSION_SECRET
