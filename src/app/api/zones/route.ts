import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";

export async function GET() {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "unauthorized" }, { status: 401 });
    }

    const zones = await prisma.zone.findMany({
      where: { userId: session.userId },
      orderBy: { createdAt: "asc" },
      include: {
        rates: {
          orderBy: { startYear: "asc" },
        },
      },
    });

    return NextResponse.json({ zones });
  } catch (error) {
    console.error("zones GET failed", error);
    return NextResponse.json(
      { error: "internal_error" },
      { status: 500 },
    );
  }
}

export async function POST(request: Request) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "unauthorized" }, { status: 401 });
    }

    const body = await request.json().catch(() => null);
    const name = typeof body?.name === "string" ? body.name.trim() : "";

    if (!name || name.length > 120) {
      return NextResponse.json(
        { error: "name is required" },
        { status: 400 },
      );
    }

    const zone = await prisma.zone.create({
      data: { name, userId: session.userId },
    });

    return NextResponse.json(zone, { status: 201 });
  } catch (error) {
    console.error("zones POST failed", error);
    return NextResponse.json(
      { error: "internal_error" },
      { status: 500 },
    );
  }
}
