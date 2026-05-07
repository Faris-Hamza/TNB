import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";

type RouteContext = {
  params: Promise<{
    zoneId: string;
    rateId: string;
  }>;
};

export async function PATCH(request: Request, context: RouteContext) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "unauthorized" }, { status: 401 });
    }

    const { rateId, zoneId } = await context.params;
    if (!rateId || !zoneId) {
      return NextResponse.json({ error: "invalid id" }, { status: 400 });
    }
    const zone = await prisma.zone.findFirst({
      where: { id: zoneId, userId: session.userId },
    });

    if (!zone) {
      return NextResponse.json({ error: "not found" }, { status: 404 });
    }
    const body = await request.json().catch(() => null);
    const updates: { startYear?: number; pricePerMeter?: number } = {};

    if (body?.startYear !== undefined) {
      const startYear = Number(body.startYear);
      if (!Number.isInteger(startYear) || startYear < 1900) {
        return NextResponse.json(
          { error: "startYear must be a valid year" },
          { status: 400 },
        );
      }
      updates.startYear = startYear;
    }

    if (body?.pricePerMeter !== undefined) {
      const pricePerMeter = Number(body.pricePerMeter);
      if (!Number.isFinite(pricePerMeter) || pricePerMeter <= 0) {
        return NextResponse.json(
          { error: "pricePerMeter must be a positive number" },
          { status: 400 },
        );
      }
      updates.pricePerMeter = pricePerMeter;
    }

    if (Object.keys(updates).length === 0) {
      return NextResponse.json(
        { error: "No valid fields to update" },
        { status: 400 },
      );
    }

    const updated = await prisma.zoneRate.updateMany({
      where: { id: rateId, zoneId },
      data: updates,
    });

    if (updated.count === 0) {
      return NextResponse.json({ error: "not found" }, { status: 404 });
    }

    const rate = await prisma.zoneRate.findUnique({ where: { id: rateId } });

    return NextResponse.json(rate);
  } catch (error) {
    console.error("zones/[zoneId]/rates/[rateId] PATCH failed", error);
    return NextResponse.json(
      { error: "internal_error" },
      { status: 500 },
    );
  }
}

export async function DELETE(_: Request, context: RouteContext) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "unauthorized" }, { status: 401 });
    }

    const { rateId, zoneId } = await context.params;
    if (!rateId || !zoneId) {
      return NextResponse.json({ error: "invalid id" }, { status: 400 });
    }
    const zone = await prisma.zone.findFirst({
      where: { id: zoneId, userId: session.userId },
    });

    if (!zone) {
      return NextResponse.json({ error: "not found" }, { status: 404 });
    }

    const deleted = await prisma.zoneRate.deleteMany({
      where: { id: rateId, zoneId },
    });

    if (deleted.count === 0) {
      return NextResponse.json({ error: "not found" }, { status: 404 });
    }

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("zones/[zoneId]/rates/[rateId] DELETE failed", error);
    return NextResponse.json(
      { error: "internal_error" },
      { status: 500 },
    );
  }
}
