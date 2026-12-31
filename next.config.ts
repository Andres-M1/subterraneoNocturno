import type { NextConfig } from "next";
import { hostDelStoreDeBlob } from "./src/lib/host-blob";

const esDesarrollo = process.env.NODE_ENV === "development";

// Sin el host de nuestro Blob, el sitio saldría sin imágenes: mejor que el
// build falle. El mensaje nunca incluye el valor de la variable.
const hostDeBlob = hostDelStoreDeBlob(process.env.BLOB_READ_WRITE_TOKEN);
if (!hostDeBlob) {
  throw new Error(
    "Falta BLOB_READ_WRITE_TOKEN o no tiene el formato correcto. Sin esa variable no se " +
      "pueden mostrar las imágenes: cargala en Vercel (Settings → Environment Variables) o en .env.local.",
  );
}

// Next.js inserta scripts y estilos en línea en las páginas estáticas,
// por eso hace falta 'unsafe-inline'. 'unsafe-eval' es solo para desarrollo.
const politicaDeContenido = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${esDesarrollo ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data:",
  // El navegador sube la portada directo a la API de Vercel Blob.
  "connect-src 'self' https://vercel.com/api/blob/",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join("; ");

const headersDeSeguridad = [
  { key: "Content-Security-Policy", value: politicaDeContenido },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
  // Las ventanas de otros sitios no pueden manejar la nuestra.
  { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
  { key: "Strict-Transport-Security", value: "max-age=63072000" },
];

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  poweredByHeader: false,
  // Solo para `npm run dev`: deja probar desde el celular por la red de casa.
  // En la web publicada no tiene efecto.
  allowedDevOrigins: ["192.168.1.16"],
  images: {
    // Solo imágenes de nuestro Blob y sus carpetas; las sirve optimizadas
    // Next (img-src 'self'). Host exacto y sin "?…": si no, cualquiera podría
    // gastar nuestro cupo de Vercel con imágenes ajenas o direcciones repetidas.
    remotePatterns: [
      "/portadas/**",
      "/flyers/**",
      "/bandas/**",
      "/resenas/**",
      "/ilustradores/**",
      "/notas/**",
      "/noticias/**",
    ].map((pathname) => ({
      protocol: "https" as const,
      hostname: hostDeBlob,
      pathname,
      search: "",
    })),
    // 75 es la de siempre; 90 la usan las reseñas, notas y noticias ampliadas, para la letra chica.
    qualities: [75, 90],
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  async headers() {
    return [
      { source: "/:path*", headers: headersDeSeguridad },
      // El panel y el login no aparecen en los buscadores (incluye /admin).
      { source: "/admin/:path*", headers: [{ key: "X-Robots-Tag", value: "noindex" }] },
    ];
  },
};

export default nextConfig;
