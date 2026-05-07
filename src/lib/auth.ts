import { createHmac, timingSafeEqual } from "crypto";
import type { NextResponse } from "next/server";

const SESSION_COOKIE = "tnb_session";
const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7;

const getSecret = () => {
  const secret = process.env.AUTH_SECRET;
  if (!secret) {
    throw new Error("AUTH_SECRET is required.");
  }
  return secret;
};

type SessionPayload = {
  userId: string;
  email: string;
  iat: number;
  exp: number;
};

const encode = (payload: SessionPayload) =>
  Buffer.from(JSON.stringify(payload)).toString("base64url");

const decode = (value: string) =>
  JSON.parse(Buffer.from(value, "base64url").toString("utf8")) as SessionPayload;

const sign = (value: string) => {
  const secret = getSecret();
  return createHmac("sha256", secret).update(value).digest("base64url");
};

export const createSessionToken = (payload: {
  userId: string;
  email: string;
}) => {
  const now = Math.floor(Date.now() / 1000);
  const session: SessionPayload = {
    userId: payload.userId,
    email: payload.email,
    iat: now,
    exp: now + SESSION_TTL_SECONDS,
  };

  const encoded = encode(session);
  const signature = sign(encoded);
  return `${encoded}.${signature}`;
};

export const verifySessionToken = (token?: string | null) => {
  if (!token) {
    return null;
  }

  const [encoded, signature] = token.split(".");
  if (!encoded || !signature) {
    return null;
  }

  const expected = sign(encoded);
  const signatureBuffer = Buffer.from(signature);
  const expectedBuffer = Buffer.from(expected);
  if (signatureBuffer.length !== expectedBuffer.length) {
    return null;
  }

  if (!timingSafeEqual(signatureBuffer, expectedBuffer)) {
    return null;
  }

  const session = decode(encoded);
  if (session.exp < Math.floor(Date.now() / 1000)) {
    return null;
  }

  return session;
};

export const setSessionCookie = (
  response: NextResponse,
  payload: { userId: string; email: string },
) => {
  const token = createSessionToken(payload);
  response.cookies.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: SESSION_TTL_SECONDS,
    path: "/",
  });
};

export const clearSessionCookie = (response: NextResponse) => {
  response.cookies.set(SESSION_COOKIE, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: 0,
    path: "/",
  });
};

export const getSessionCookieName = () => SESSION_COOKIE;
