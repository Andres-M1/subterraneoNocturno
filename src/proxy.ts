import { NextResponse, type NextRequest } from "next/server";
import { COOKIE_SESION, esSesionValida } from "@/lib/auth";

// Primera barrera para /admin. No reemplaza la verificación
// en cada página, ruta de API y server action.
export function proxy(request: NextRequest) {
  if (
    request.nextUrl.pathname === "/admin/login" ||
    esSesionValida(request.cookies.get(COOKIE_SESION)?.value)
  ) {
    return NextResponse.next();
  }
  return NextResponse.redirect(new URL("/admin/login", request.url));
}

export const config = {
  matcher: ["/admin/:path*"],
};
