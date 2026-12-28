import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import {
  DEFAULT_LOCALE,
  isLocale,
  type Locale,
} from "@/i18n/config";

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

  const withPathname = () => {
    const headers = new Headers(req.headers);
    headers.set("x-pathname", pathname);
    return { request: { headers } };
  };

  // Admin auth guard.
  if (pathname.startsWith("/admin")) {
    const token = req.cookies.get("token")?.value;
    const isLogin = pathname === "/admin/login";
    // Reset links are opened by signed-out admins — never gate them behind login.
    const isResetPassword =
      pathname === "/admin/reset-password" ||
      pathname.startsWith("/admin/reset-password/");
    if (!isLogin && !isResetPassword && !token) {
      return NextResponse.redirect(new URL("/admin/login", req.url));
    }
    return NextResponse.next(withPathname());
  }

  // Landing pages stay at their root URLs (hand-authored, English-only).
  if (pathname === "/pages" || pathname.startsWith("/pages/")) {
    return NextResponse.next(withPathname());
  }

  // Already locale-prefixed.
  const first = pathname.split("/")[1] ?? "";
  if (isLocale(first)) {
    return NextResponse.next(withPathname());
  }

  const locale = detectLocale(req);
  const url = req.nextUrl.clone();
  url.pathname = `/${locale}${pathname === "/" ? "" : pathname}`;
  return NextResponse.redirect(url);
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\..*).*)"],
};
