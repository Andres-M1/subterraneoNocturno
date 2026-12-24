# Instrucciones para Claude

- Comunicate siempre en español.
- Explicá los cambios que realizás.
- Utilizá nombres de variables descriptivos.
- Seguí buenas prácticas de programación.
- No modifiques código que no esté relacionado con la tarea.
- Antes de realizar cambios importantes, explicá qué vas a hacer.
- Mantené todo simple: nada de capas o librerías que no hagan falta.
- Confirmá antes de instalar dependencias nuevas.
- La seguridad es prioridad: ante la duda, elegí la opción más segura.

# Proyecto: Subterráneo Nocturno

Web para publicar y leer fanzines sobre bandas de rock.
Un único admin carga los números. El público solo lee.

## Stack
- Next.js (App Router) + TypeScript
- Tailwind CSS
- Postgres en Neon (desde el Marketplace de Vercel)
- Prisma como ORM
- Vercel Blob para las portadas (los PDF viven en Google Drive)
- Zod para validar datos
- Login admin propio: contraseña hasheada + cookie de sesión firmada
- Deploy en Vercel

## Estructura
```
src/
  app/
    page.tsx              # Inicio: último número destacado
    numeros/page.tsx      # Listado de números
    numeros/[id]/page.tsx # Detalle con links a FlipHTML5 y Google Drive
    admin/page.tsx        # Panel del admin (protegido)
    admin/login/page.tsx  # Login
    api/                  # Rutas para subir y editar
  components/             # Componentes reutilizables
  lib/
    db.ts                 # Cliente de Prisma
    auth.ts               # Sesión y verificación del admin
    validaciones.ts       # Esquemas de Zod
prisma/
  schema.prisma           # Modelo de datos
middleware.ts             # Primera barrera para /admin
.env.local                # Variables (no se sube a git)
```

## Datos
Modelo `Numero`: id, titulo, numero, fecha, descripcion, portadaUrl, linkCarpetaDrive, linkFlipbook, creadoEn
- `linkCarpetaDrive`: link de Google Drive al PDF o a su carpeta. Obligatorio en el formulario; en la base acepta vacío.
- `linkFlipbook`: opcional, link de fliphtml5.com para leer online.
- Los PDF no se suben a la web: viven en Google Drive.

## Diseño
- Todavía no está definido. Por ahora: estética oscura y underground, limpia y legible.
- Portadas grandes como protagonistas, poco texto, mucho aire.
- Responsive desde celular.
- Colores y tipografías centralizados en la config de Tailwind para cambiarlos fácil después.

## Seguridad (prioridad máxima)
- Contraseña del admin guardada como hash (bcrypt o argon2), nunca en texto plano.
- Sesión en cookie firmada: httpOnly, secure, sameSite=strict, con expiración.
- Verificar la sesión en CADA ruta de API y server action que escriba, no solo en el middleware.
- Limitar intentos de login (rate limit) para frenar fuerza bruta.
- Validar todo lo que entra con Zod.
- Archivos: solo imágenes de portada (JPG, PNG o WebP), chequear tipo real y tamaño máximo.
- Links externos: solo Google Drive y fliphtml5.com, validando el host exacto.
- Usar siempre Prisma para consultas, nunca SQL armado a mano.
- Secretos solo en variables de entorno, .env.local en .gitignore.
- Headers de seguridad en next.config (CSP, X-Frame-Options, etc.).
- Mantener dependencias actualizadas y revisar con npm audit.
- Mensajes de error genéricos al público, sin detalles internos.

## Variables de entorno
- SUBTERRANEO_DB_DATABASE_URL: conexión de la app (con pooler)
- SUBTERRANEO_DB_DATABASE_URL_UNPOOLED: conexión directa, solo para migraciones
- BLOB_READ_WRITE_TOKEN, ADMIN_USER, ADMIN_PASSWORD_HASH, SESSION_SECRET