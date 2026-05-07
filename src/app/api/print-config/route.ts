import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";

const toNullableText = (value: unknown) => {
  if (typeof value !== "string") {
    return null;
  }
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
};

export async function GET() {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "unauthorized" }, { status: 401 });
    }

    const config = await prisma.printConfig.findUnique({
      where: { userId: session.userId },
    });

    return NextResponse.json({ config });
  } catch (error) {
    console.error("print-config GET failed", error);
    return NextResponse.json(
      { error: "internal_error" },
      { status: 500 },
    );
  }
}

export async function PUT(request: Request) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "unauthorized" }, { status: 401 });
    }

    const body = await request.json().catch(() => null);
    const clamp = (value: string | null, max: number) =>
      value && value.length > max ? value.slice(0, max) : value;

    const data = {
      communeName: clamp(toNullableText(body?.communeName), 120),
      provinceName: clamp(toNullableText(body?.provinceName), 120),
      serviceName: clamp(toNullableText(body?.serviceName), 120),
      address: clamp(toNullableText(body?.address), 240),
      phone: clamp(toNullableText(body?.phone), 60),
      footerNote: clamp(toNullableText(body?.footerNote), 500),
    };

    const config = await prisma.printConfig.upsert({
      where: { userId: session.userId },
      create: { userId: session.userId, ...data },
      update: data,
    });

    return NextResponse.json({ config });
  } catch (error) {
    console.error("print-config PUT failed", error);
    return NextResponse.json(
      { error: "internal_error" },
      { status: 500 },
    );
  }
}
