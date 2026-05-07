import { NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { randomBytes } from "crypto";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";

const DELETED_STATUS = "Deleted";

const createReference = () => {
  const stamp = new Date().toISOString().slice(0, 10).replace(/-/g, "");
  const suffix = randomBytes(3).toString("hex").toUpperCase();
  return `TNB-${stamp}-${suffix}`;
};

export async function GET() {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "unauthorized" }, { status: 401 });
    }

    const entries = await prisma.historyEntry.findMany({
      where: { userId: session.userId, status: { not: DELETED_STATUS } },
      orderBy: { createdAt: "desc" },
      take: 50,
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

    return NextResponse.json({ entries });
  } catch (error) {
    console.error("history GET failed", error);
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
    const title =
      typeof body?.title === "string" ? body.title.trim() : "";
    const details =
      typeof body?.details === "string" ? body.details.trim() : null;
    const status =
      typeof body?.status === "string" ? body.status.trim() : undefined;

    if (!title || title.length > 200) {
      return NextResponse.json(
        { error: "title is required and must be under 200 chars" },
        { status: 400 },
      );
    }
    if (details && details.length > 2000) {
      return NextResponse.json(
        { error: "details must be under 2000 chars" },
        { status: 400 },
      );
    }

    const payload =
      typeof body?.payload === "object" && body.payload !== null
        ? (body.payload as Prisma.InputJsonValue)
        : undefined;

    let entry = null;
    for (let attempt = 0; attempt < 3; attempt += 1) {
      try {
        entry = await prisma.historyEntry.create({
          data: {
            reference: createReference(),
            title,
            details,
            payload,
            status,
            userId: session.userId,
          },
        });
        break;
      } catch (error) {
        if (
          error instanceof Prisma.PrismaClientKnownRequestError &&
          error.code === "P2002"
        ) {
          continue;
        }
        throw error;
      }
    }

    if (!entry) {
      return NextResponse.json(
        { error: "Unable to generate a unique reference" },
        { status: 500 },
      );
    }

    return NextResponse.json(entry, { status: 201 });
  } catch (error) {
    console.error("history POST failed", error);
    return NextResponse.json(
      { error: "internal_error" },
      { status: 500 },
    );
  }
}
