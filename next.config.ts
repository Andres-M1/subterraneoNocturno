import type { NextConfig } from "next";

const esDesarrollo = process.env.NODE_ENV === "development";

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
    // Solo imágenes de nuestras carpetas de Vercel Blob; las sirve
    // optimizadas Next (img-src 'self').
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
      hostname: "*.public.blob.vercel-storage.com",
      pathname,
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
    return [{ source: "/:path*", headers: headersDeSeguridad }];
  },
};

export default nextConfig;
