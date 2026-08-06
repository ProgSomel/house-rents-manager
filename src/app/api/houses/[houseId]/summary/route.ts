import { NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";
import { requireUserId, notFound, badRequest } from "@/lib/api-helpers";
import { computeMonthSummary } from "@/lib/calculations";

type Params = { params: Promise<{ houseId: string }> };

// GET /api/houses/:houseId/summary?year=&month= - aggregated totals for a month
export async function GET(request: Request, { params }: Params) {
  const { userId, unauthorized } = await requireUserId();
  if (unauthorized) return unauthorized;

  const { houseId } = await params;
  const { searchParams } = new URL(request.url);
  const year = Number(searchParams.get("year"));
  const month = Number(searchParams.get("month"));
  if (!year || !month || month < 1 || month > 12) {
    return badRequest("year and month query params are required");
  }

  const house = await prisma.house.findFirst({ where: { id: houseId, userId } });
  if (!house) return notFound("House");

  const roomMonths = await prisma.roomMonth.findMany({
    where: { year, month, room: { houseId } },
  });

  const houseMonth = await prisma.houseMonth.findFirst({
    where: { houseId, year, month },
    include: { expenses: { include: { transactions: true } } },
  });

  const transactionAmounts =
    houseMonth?.expenses.flatMap((e) => e.transactions.map((t) => t.amount)) ?? [];

  const summary = computeMonthSummary(roomMonths, house.electricityRatePerUnit, transactionAmounts);

  return NextResponse.json({
    ...summary,
    roomsRecorded: roomMonths.length,
    totalRooms: await prisma.room.count({ where: { houseId } }),
  });
}
