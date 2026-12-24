import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { DEFAULT_LOCALE, isLocale, type Locale } from "@/i18n/config";

function detectLocale(req: NextRequest): Locale {
  const cookie = req.cookies.get("NEXT_LOCALE")?.value;
  if (cookie && isLocale(cookie)) return cookie;

  const accept = req.headers.get("accept-language") ?? "";
  for (const part of accept.split(",")) {
    const tag = part.split(";")[0]?.trim().toLowerCase() ?? "";
    if (tag.startsWith("id")) return "id";
    if (tag.startsWith("en")) return "en";
  }
  return DEFAULT_LOCALE;
}

export function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;

  // Admin auth guard.
  if (pathname.startsWith("/admin")) {
    const token = req.cookies.get("token")?.value;
    const isLogin = pathname === "/admin/login";
    // Reset-password links are opened by signed-out admins holding a token.
    const isResetPassword = pathname.startsWith("/admin/reset-password/");
    if (!isLogin && !isResetPassword && !token) {
      return NextResponse.redirect(new URL("/admin/login", req.url));
    }
    if (isLogin && token) {
      return NextResponse.redirect(new URL("/admin", req.url));
    }
    return NextResponse.next();
  }

  // OpenGraph image endpoint is shared across locales (not locale-prefixed).
  if (pathname === "/og") {
    return NextResponse.next();
  }

  // Already locale-prefixed.
  const first = pathname.split("/")[1] ?? "";
  if (isLocale(first)) {
    return NextResponse.next();
  }

  const locale = detectLocale(req);
  const url = req.nextUrl.clone();
  url.pathname = `/${locale}${pathname === "/" ? "" : pathname}`;
  return NextResponse.redirect(url);
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\..*).*)"],
};
