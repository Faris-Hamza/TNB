import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";

const SESSION_COOKIE = "tnb_session";
const LOGIN_PATH = "/auth/login";

type SessionPayload = {
  userId: string;
  email: string;
  iat: number;
  exp: number;
};

const base64UrlToString = (value: string) => {
  const normalized = value.replace(/-/g, "+").replace(/_/g, "/");
  const padded = normalized.padEnd(
    normalized.length + ((4 - (normalized.length % 4)) % 4),
    "=",
  );
  return atob(padded);
};

const base64UrlFromBytes = (bytes: Uint8Array) => {
  let binary = "";
  for (let index = 0; index < bytes.length; index += 1) {
    binary += String.fromCharCode(bytes[index]);
  }
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
};

const timingSafeEqualString = (a: string, b: string) => {
  if (a.length !== b.length) return false;
  let out = 0;
  for (let index = 0; index < a.length; index += 1) {
    out |= a.charCodeAt(index) ^ b.charCodeAt(index);
  }
  return out === 0;
};

const verifySessionTokenEdge = async (token?: string | null) => {
  if (!token) return null;
  const secret = process.env.AUTH_SECRET;
  if (!secret) return null;

  const [encoded, signature] = token.split(".");
  if (!encoded || !signature) return null;

  let session: SessionPayload;
  try {
    const json = base64UrlToString(encoded);
    session = JSON.parse(json) as SessionPayload;
  } catch {
    return null;
  }

  if (!session?.userId || !session?.email || !session?.exp) return null;
  if (session.exp < Math.floor(Date.now() / 1000)) return null;

  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const expectedSig = await crypto.subtle.sign(
    "HMAC",
    key,
    new TextEncoder().encode(encoded),
  );
  const expected = base64UrlFromBytes(new Uint8Array(expectedSig));
  if (!timingSafeEqualString(signature, expected)) return null;

  return session;
};

const isPublicFilePath = (pathname: string) => {
  if (pathname.startsWith("/_next")) return true;
  if (pathname === "/favicon.ico") return true;
  if (pathname === "/sw.js") return true;
  if (pathname === "/robots.txt") return true;
  if (pathname === "/sitemap.xml") return true;
  return false;
};

const isPublicApiPath = (pathname: string) => {
  if (pathname === "/api/health") return true;
  return pathname.startsWith("/api/auth/");
};

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (isPublicFilePath(pathname)) {
    return NextResponse.next();
  }

  const token = request.cookies.get(SESSION_COOKIE)?.value;
  const session = await verifySessionTokenEdge(token);

  if (pathname.startsWith("/auth")) {
    if (session) {
      const homeUrl = request.nextUrl.clone();
      homeUrl.pathname = "/";
      return NextResponse.redirect(homeUrl);
    }
    return NextResponse.next();
  }

  if (pathname.startsWith("/api")) {
    if (isPublicApiPath(pathname)) {
      return NextResponse.next();
    }

    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    return NextResponse.next();
  }

  if (!session) {
    const loginUrl = request.nextUrl.clone();
    loginUrl.pathname = LOGIN_PATH;
    loginUrl.searchParams.set("next", `${pathname}${request.nextUrl.search}`);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}
