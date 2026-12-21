import { NextResponse, type NextRequest } from "next/server";

// Primera barrera para /admin. Todavía no hay sesiones, así que se bloquea
// siempre. Pendiente: dejar pasar cuando la sesión sea válida.
export function proxy(request: NextRequest) {
  if (request.nextUrl.pathname === "/admin/login") {
    return NextResponse.next();
  }
  return NextResponse.redirect(new URL("/admin/login", request.url));
}

export const config = {
  matcher: ["/admin/:path*"],
};
