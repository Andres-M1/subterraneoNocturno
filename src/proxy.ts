import { NextResponse, type NextRequest } from "next/server";
import { COOKIE_SESION, esSesionValida } from "@/lib/auth";
import { esRegistroInexistente } from "@/lib/existe-registro";

export async function proxy(request: NextRequest) {
  const ruta = request.nextUrl.pathname;
  if (ruta === "/admin" || ruta.startsWith("/admin/")) return protegerPanel(request);

  // Un registro borrado tiene que responder 404. Se decide acá porque Next
  // empieza a mandar la página (con estado 200) antes de buscar el registro.
  // La ruta de destino no existe a propósito: muestra app/not-found.tsx.
  if (await esRegistroInexistente(ruta)) {
    return NextResponse.rewrite(new URL("/no-encontrado", request.url));
  }
  return NextResponse.next();
}

// Primera barrera para /admin. No reemplaza la verificación
// en cada página, ruta de API y server action.
function protegerPanel(request: NextRequest) {
  if (
    request.nextUrl.pathname === "/admin/login" ||
    esSesionValida(request.cookies.get(COOKIE_SESION)?.value)
  ) {
    return NextResponse.next();
  }
  return NextResponse.redirect(new URL("/admin/login", request.url));
}

export const config = {
  matcher: [
    "/admin/:path*",
    // Páginas de detalle, solo al abrirlas directo (sin el header "rsc"). Al
    // navegar dentro del sitio alcanza con el notFound() de cada página, y así
    // la precarga de links no consulta la base.
    {
      source: "/(numeros|noticias|bandas|resenas|ilustradores|notas)/:id",
      missing: [{ type: "header", key: "rsc" }],
    },
  ],
};
