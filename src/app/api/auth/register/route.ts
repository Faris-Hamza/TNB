import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { hashPassword } from "@/lib/password";
import { setSessionCookie } from "@/lib/auth";

const isValidEmail = (value: string) =>
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => null);
    const email = typeof body?.email === "string" ? body.email.trim() : "";
    const password = typeof body?.password === "string" ? body.password : "";

    if (!email || !isValidEmail(email) || email.length > 320) {
      return NextResponse.json({ error: "email is invalid" }, { status: 400 });
    }

    if (password.length < 8 || password.length > 128) {
      return NextResponse.json(
        { error: "password must be at least 8 characters" },
        { status: 400 },
      );
    }

    const existing = await prisma.user.findUnique({
      where: { email: email.toLowerCase() },
    });

    if (existing) {
      return NextResponse.json({ error: "email already used" }, { status: 409 });
    }

    const user = await prisma.user.create({
      data: {
        email: email.toLowerCase(),
        passwordHash: hashPassword(password),
      },
    });

    const response = NextResponse.json({ user: { id: user.id, email: user.email } });
    setSessionCookie(response, { userId: user.id, email: user.email });
    return response;
  } catch (error) {
    console.error("auth/register POST failed", error);
    return NextResponse.json(
      { error: "internal_error" },
      { status: 500 },
    );
  }
}
