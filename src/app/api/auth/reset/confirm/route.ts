import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { hashPassword } from "@/lib/password";

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => null);
    const token = typeof body?.token === "string" ? body.token.trim() : "";
    const password = typeof body?.password === "string" ? body.password : "";

    if (!token || token.length > 200 || password.length < 8 || password.length > 128) {
      return NextResponse.json(
        { error: "token and password are required" },
        { status: 400 },
      );
    }

    const user = await prisma.user.findFirst({
      where: {
        resetToken: token,
        resetTokenExpires: { gt: new Date() },
      },
    });

    if (!user) {
      return NextResponse.json({ error: "token invalid" }, { status: 400 });
    }

    await prisma.user.update({
      where: { id: user.id },
      data: {
        passwordHash: hashPassword(password),
        resetToken: null,
        resetTokenExpires: null,
      },
    });

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("auth/reset/confirm POST failed", error);
    return NextResponse.json(
      { error: "internal_error" },
      { status: 500 },
    );
  }
}
