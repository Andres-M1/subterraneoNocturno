import type { NextConfig } from "next";

const esDesarrollo = process.env.NODE_ENV === "development";

// Next.js inserta scripts y estilos en línea en las páginas estáticas,
// por eso hace falta 'unsafe-inline'. 'unsafe-eval' es solo para desarrollo.
const politicaDeContenido = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${esDesarrollo ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data:",
  // El navegador sube los archivos directo a la API de Vercel Blob.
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
  images: {
    // Solo portadas de Vercel Blob; las sirve optimizadas Next (img-src 'self').
    remotePatterns: [
      {
        protocol: "https",
        hostname: "*.public.blob.vercel-storage.com",
        pathname: "/portadas/**",
      },
    ],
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
