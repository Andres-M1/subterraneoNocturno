import type { NextConfig } from "next";
import { hostDelStoreDeBlob } from "./src/lib/host-blob";

const esDesarrollo = process.env.NODE_ENV === "development";

// Solo nuestro store de Blob, no cualquiera de Vercel.
const hostBlob = hostDelStoreDeBlob(process.env.BLOB_READ_WRITE_TOKEN);
if (!hostBlob) throw new Error("Falta o es inválida BLOB_READ_WRITE_TOKEN");

// Next.js inserta scripts y estilos en línea en las páginas estáticas,
// por eso hace falta 'unsafe-inline'. 'unsafe-eval' es solo para desarrollo.
const politicaDeContenido = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${esDesarrollo ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data:",
  // El navegador sube los archivos directo a la API de Vercel Blob
  // y el lector pide el PDF por partes a nuestro store.
  `connect-src 'self' https://vercel.com/api/blob/ https://${hostBlob}`,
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
