import { NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";
import { requireUserId, findOwnedRoom, notFound, badRequest } from "@/lib/api-helpers";
import { roomMonthSchema } from "@/lib/validations";

type Params = { params: Promise<{ roomId: string }> };

// GET /api/rooms/:roomId/months - full month-by-month history for a room
export async function GET(_request: Request, { params }: Params) {
  const { userId, unauthorized } = await requireUserId();
  if (unauthorized) return unauthorized;

  const { roomId } = await params;
  const room = await findOwnedRoom(roomId, userId);
  if (!room) return notFound("Room");

  const roomMonths = await prisma.roomMonth.findMany({
    where: { roomId },
    orderBy: [{ year: "desc" }, { month: "desc" }],
  });

  return NextResponse.json(roomMonths);
}

// POST /api/rooms/:roomId/months - create or overwrite the record for a year/month
export async function POST(request: Request, { params }: Params) {
  const { userId, unauthorized } = await requireUserId();
  if (unauthorized) return unauthorized;

  const { roomId } = await params;
  const room = await findOwnedRoom(roomId, userId);
  if (!room) return notFound("Room");

  const body = await request.json().catch(() => null);
  if (!body) return badRequest("Invalid request body");

  const parsed = roomMonthSchema.safeParse(body);
  if (!parsed.success) return badRequest(parsed.error.issues[0]?.message ?? "Invalid input");

  const { year, month, ...rest } = parsed.data;

  const roomMonth = await prisma.roomMonth.upsert({
    where: { roomId_year_month: { roomId, year, month } },
    create: { roomId, year, month, ...rest },
    update: rest,
  });

  return NextResponse.json(roomMonth, { status: 201 });
}
