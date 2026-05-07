import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";

type RouteContext = {
  params: Promise<{
    zoneId: string;
  }>;
};

export async function POST(request: Request, context: RouteContext) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "unauthorized" }, { status: 401 });
    }

    const { zoneId } = await context.params;
    if (!zoneId || zoneId.length > 100) {
      return NextResponse.json({ error: "invalid zone id" }, { status: 400 });
    }
    const zone = await prisma.zone.findFirst({
      where: { id: zoneId, userId: session.userId },
    });

    if (!zone) {
      return NextResponse.json({ error: "not found" }, { status: 404 });
    }
    const body = await request.json().catch(() => null);
    const startYear = Number(body?.startYear);
    const pricePerMeter = Number(body?.pricePerMeter);

    if (!Number.isInteger(startYear) || startYear < 1900) {
      return NextResponse.json(
        { error: "startYear must be a valid year" },
        { status: 400 },
      );
    }

    if (!Number.isFinite(pricePerMeter) || pricePerMeter <= 0) {
      return NextResponse.json(
        { error: "pricePerMeter must be a positive number" },
        { status: 400 },
      );
    }

    const rate = await prisma.zoneRate.create({
      data: {
        zoneId,
        startYear,
        pricePerMeter,
      },
    });

    return NextResponse.json(rate, { status: 201 });
  } catch (error) {
    console.error("zones/[zoneId]/rates POST failed", error);
    if (
      error instanceof Error &&
      "code" in error &&
      // Prisma client codes are stringly typed on runtime errors
      (error as { code?: string }).code === "P2002"
    ) {
      return NextResponse.json(
        { error: "rate already exists for this year" },
        { status: 409 },
      );
    }
    return NextResponse.json(
      { error: "internal_error" },
      { status: 500 },
    );
  }
}
