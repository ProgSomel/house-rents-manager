import { NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";
import { requireUserId, findOwnedRoom, notFound, badRequest } from "@/lib/api-helpers";
import { computeRoomMonth } from "@/lib/calculations";

type Params = { params: Promise<{ roomId: string }> };

// GET /api/rooms/:roomId/months/defaults?year=&month=
// Suggests previousUnits (= prior month's currentUnits) and dueAmount
// (= prior month's totalPayable) for a new room-month record. The caller
// (year, month) is compared chronologically against existing records to find
// the most recent one that precedes it.
export async function GET(request: Request, { params }: Params) {
  const { userId, unauthorized } = await requireUserId();
  if (unauthorized) return unauthorized;

  const { roomId } = await params;
  const room = await findOwnedRoom(roomId, userId);
  if (!room) return notFound("Room");

  const { searchParams } = new URL(request.url);
  const year = Number(searchParams.get("year"));
  const month = Number(searchParams.get("month"));
  if (!year || !month || month < 1 || month > 12) {
    return badRequest("year and month query params are required");
  }

  const priorMonths = await prisma.roomMonth.findMany({
    where: { roomId },
    orderBy: [{ year: "desc" }, { month: "desc" }],
  });

  const target = year * 12 + month;
  const previous = priorMonths.find((rm) => rm.year * 12 + rm.month < target);

  if (!previous) {
    return NextResponse.json({
      rentAmount: room.baseRent,
      previousUnits: 0,
      dueAmount: 0,
    });
  }

  const computed = computeRoomMonth(previous, room.house.electricityRatePerUnit);

  return NextResponse.json({
    rentAmount: previous.rentAmount,
    previousUnits: previous.currentUnits,
    dueAmount: computed.totalPayable,
  });
}
