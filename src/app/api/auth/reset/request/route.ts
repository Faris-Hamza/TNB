import { NextResponse } from "next/server";
import { randomBytes } from "crypto";
import { prisma } from "@/lib/prisma";

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => null);
    const email = typeof body?.email === "string" ? body.email.trim() : "";

    if (!email || email.length > 320) {
      return NextResponse.json({ error: "email is required" }, { status: 400 });
    }

    const user = await prisma.user.findUnique({
      where: { email: email.toLowerCase() },
    });

    if (!user) {
      return NextResponse.json({ ok: true });
    }

    const resetToken = randomBytes(24).toString("hex");
    const resetTokenExpires = new Date(Date.now() + 60 * 60 * 1000);

    await prisma.user.update({
      where: { id: user.id },
      data: { resetToken, resetTokenExpires },
    });

    const payload: Record<string, string> = { ok: "true" };
    if (process.env.NODE_ENV !== "production") {
      payload.resetToken = resetToken;
    }

    return NextResponse.json(payload);
  } catch (error) {
    console.error("auth/reset/request POST failed", error);
    return NextResponse.json(
      { error: "internal_error" },
      { status: 500 },
    );
  }
}
