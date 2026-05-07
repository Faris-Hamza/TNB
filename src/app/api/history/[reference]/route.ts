import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";

const DELETED_STATUS = "Deleted";

type RouteParams = {
  params: Promise<{
    reference: string;
  }>;
};

export async function GET(_request: Request, { params }: RouteParams) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "unauthorized" }, { status: 401 });
    }

    const { reference: rawReference } = await params;
    const reference = rawReference
      ? decodeURIComponent(rawReference)
      : "";

    if (!reference || reference.length > 64) {
      return NextResponse.json(
        { error: "reference is required" },
        { status: 400 },
      );
    }

    const entry = await prisma.historyEntry.findFirst({
      where: { reference, userId: session.userId, status: { not: DELETED_STATUS } },
      select: {
        id: true,
        reference: true,
        title: true,
        details: true,
        status: true,
        userId: true,
        createdAt: true,
      },
    });

    if (!entry) {
      return NextResponse.json({ error: "not found" }, { status: 404 });
    }

    return NextResponse.json({ entry });
  } catch (error) {
    console.error("history/[reference] GET failed", error);
    return NextResponse.json(
      { error: "internal_error" },
      { status: 500 },
    );
  }
}

export async function PATCH(request: Request, { params }: RouteParams) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "unauthorized" }, { status: 401 });
    }

    const { reference: rawReference } = await params;
    const reference = rawReference
      ? decodeURIComponent(rawReference)
      : "";

    if (!reference || reference.length > 64) {
      return NextResponse.json(
        { error: "reference is required" },
        { status: 400 },
      );
    }

    const body = await request.json().catch(() => null);
    const title = typeof body?.title === "string" ? body.title.trim() : "";
    const status = typeof body?.status === "string" ? body.status.trim() : "";

    if (!title || title.length > 200 || !status || status.length > 100) {
      return NextResponse.json(
        { error: "title and status are required" },
        { status: 400 },
      );
    }

    const entry = await prisma.historyEntry.findFirst({
      where: { reference, userId: session.userId, status: { not: DELETED_STATUS } },
      select: {
        id: true,
        reference: true,
        title: true,
        details: true,
        status: true,
        userId: true,
        createdAt: true,
      },
    });

    if (!entry) {
      return NextResponse.json({ error: "not found" }, { status: 404 });
    }

    const updated = await prisma.historyEntry.update({
      where: { id: entry.id },
      data: { title, status },
      select: {
        id: true,
        reference: true,
        title: true,
        details: true,
        status: true,
        userId: true,
        createdAt: true,
      },
    });

    return NextResponse.json({ entry: updated });
  } catch (error) {
    console.error("history/[reference] PATCH failed", error);
    return NextResponse.json(
      { error: "internal_error" },
      { status: 500 },
    );
  }
}

export async function DELETE(_request: Request, { params }: RouteParams) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "unauthorized" }, { status: 401 });
    }

    const { reference: rawReference } = await params;
    const reference = rawReference
      ? decodeURIComponent(rawReference)
      : "";

    if (!reference || reference.length > 64) {
      return NextResponse.json(
        { error: "reference is required" },
        { status: 400 },
      );
    }

    const entry = await prisma.historyEntry.findFirst({
      where: { reference, userId: session.userId, status: { not: DELETED_STATUS } },
      select: {
        id: true,
      },
    });

    if (!entry) {
      return NextResponse.json({ error: "not found" }, { status: 404 });
    }

    await prisma.historyEntry.update({
      where: { id: entry.id },
      data: { status: DELETED_STATUS },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("history/[reference] DELETE failed", error);
    return NextResponse.json(
      { error: "internal_error" },
      { status: 500 },
    );
  }
}
