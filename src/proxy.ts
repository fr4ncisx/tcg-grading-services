import { NextResponse, type NextRequest } from "next/server";
import { hasValidSession, SESSION_COOKIE } from "@/lib/auth/session";

function nextWithCsp(request: NextRequest): NextResponse {
  const nonce = Buffer.from(crypto.randomUUID()).toString("base64");
  const isDev = process.env.NODE_ENV === "development";
  const csp = [
    "default-src 'self'",
    `script-src 'self' 'nonce-${nonce}' 'strict-dynamic'${isDev ? " 'unsafe-eval' 'unsafe-inline'" : ""}`,
    `style-src 'self' 'nonce-${nonce}' 'unsafe-inline'`,
    "img-src 'self' blob: data:",
    "font-src 'self' data:",
    `connect-src 'self'${isDev ? " ws: wss: http://localhost:* ws://localhost:*" : ""}`,
    "worker-src 'self' blob:",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
  ].join("; ");

  const requestHeaders = new Headers(request.headers);
  requestHeaders.set("x-nonce", nonce);
  requestHeaders.set("Content-Security-Policy", csp);

  const response = NextResponse.next({ request: { headers: requestHeaders } });
  response.headers.set("Content-Security-Policy", csp);
  return response;
}

export async function proxy(request: NextRequest) {
  if (process.env.NODE_ENV === "development") {
    const throttleMs = parseInt(
      process.env.ROYAL_NETWORK_THROTTLE_MS || "0",
      10,
    );
    if (throttleMs > 0) {
      await new Promise((resolve) => setTimeout(resolve, throttleMs));
    }
  }

  const { pathname } = request.nextUrl;

  if (pathname === "/dashboard/vault") {
    const hasSessionForVault = await hasValidSession(
      request.cookies.get(SESSION_COOKIE)?.value,
    );
    if (!hasSessionForVault) {
      const url = request.nextUrl.clone();
      url.pathname = "/login";
      url.searchParams.set("next", pathname);
      return NextResponse.redirect(url);
    }
    const url = request.nextUrl.clone();
    url.pathname = "/dashboard/collection";
    return NextResponse.redirect(url);
  }

  const detailMatch = pathname.match(
    /^\/dashboard\/(requests|reports)\/([^/]+)$/,
  );
  if (detailMatch) {
    const hasSession = await hasValidSession(
      request.cookies.get(SESSION_COOKIE)?.value,
    );
    if (!hasSession) {
      const url = request.nextUrl.clone();
      url.pathname = "/login";
      url.searchParams.set("next", pathname);
      return NextResponse.redirect(url);
    }
    try {
      const origin = request.nextUrl.origin;
      const check = await fetch(
        `${origin}/api/exists?kind=${detailMatch[1] === "reports" ? "report" : "request"}&id=${encodeURIComponent(detailMatch[2])}`,
        {
          headers: { cookie: request.headers.get("cookie") ?? "" },
          cache: "no-store",
        },
      );
      if (check.status === 404 || (check.ok && !(await check.json()).exists)) {
        return new NextResponse(null, { status: 404 });
      }
    } catch {}
    return nextWithCsp(request);
  }

  const hasSession = await hasValidSession(
    request.cookies.get(SESSION_COOKIE)?.value,
  );

  if (pathname.startsWith("/dashboard") || pathname === "/onboarding") {
    if (!hasSession) {
      const url = request.nextUrl.clone();
      url.pathname = "/login";
      url.searchParams.set("next", pathname);
      return NextResponse.redirect(url);
    }
    return nextWithCsp(request);
  }

  if (pathname === "/login" || pathname === "/signup") {
    if (hasSession) {
      const url = request.nextUrl.clone();
      url.pathname = "/dashboard";
      url.searchParams.delete("next");
      return NextResponse.redirect(url);
    }
  }

  return nextWithCsp(request);
}

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico).*)"],
};
