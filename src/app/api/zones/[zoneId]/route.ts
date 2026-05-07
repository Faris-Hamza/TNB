import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";

type RouteContext = {
  params: Promise<{
    zoneId: string;
  }>;
};

export async function PATCH(request: Request, context: RouteContext) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "unauthorized" }, { status: 401 });
    }

    const { zoneId } = await context.params;
    if (!zoneId || zoneId.length > 100) {
      return NextResponse.json({ error: "invalid zone id" }, { status: 400 });
    }
    const body = await request.json().catch(() => null);
    const name = typeof body?.name === "string" ? body.name.trim() : "";

    if (!name || name.length > 120) {
      return NextResponse.json(
        { error: "name is required" },
        { status: 400 },
      );
    }

    const updated = await prisma.zone.updateMany({
      where: { id: zoneId, userId: session.userId },
      data: { name },
    });

    if (updated.count === 0) {
      return NextResponse.json({ error: "not found" }, { status: 404 });
    }

    const zone = await prisma.zone.findUnique({ where: { id: zoneId } });

    return NextResponse.json(zone);
  } catch (error) {
    console.error("zones/[zoneId] PATCH failed", error);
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

    const { zoneId } = await context.params;
    if (!zoneId || zoneId.length > 100) {
      return NextResponse.json({ error: "invalid zone id" }, { status: 400 });
    }
    const deleted = await prisma.zone.deleteMany({
      where: { id: zoneId, userId: session.userId },
    });

    if (deleted.count === 0) {
      return NextResponse.json({ error: "not found" }, { status: 404 });
    }

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("zones/[zoneId] DELETE failed", error);
    return NextResponse.json(
      { error: "internal_error" },
      { status: 500 },
    );
  }
}
