import { NextResponse } from "next/server";

import { auth } from "@/lib/auth";

const PUBLIC_PAGES = ["/login", "/register"];

// Next.js 16 renamed the "middleware" file convention to "proxy" (same
// functionality). This runs before every matched request.
export default auth((req) => {
  const { pathname } = req.nextUrl;
  const isPublicPage = PUBLIC_PAGES.some((p) => pathname.startsWith(p));

  if (!req.auth && !isPublicPage) {
    const loginUrl = new URL("/login", req.nextUrl.origin);
    loginUrl.searchParams.set("callbackUrl", pathname);
    return NextResponse.redirect(loginUrl);
  }

  if (req.auth && isPublicPage) {
    return NextResponse.redirect(new URL("/", req.nextUrl.origin));
  }

  return NextResponse.next();
});

// Runs for every page route except static assets and the API layer
// (API routes check the session themselves and respond with 401 JSON instead
// of a redirect, since they're called by fetch/SWR, not the browser's navigation).
export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico).*)"],
};
