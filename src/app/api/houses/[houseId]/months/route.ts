import { NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";
import { requireUserId, findOwnedHouse, notFound, badRequest } from "@/lib/api-helpers";

type Params = { params: Promise<{ houseId: string }> };

// GET /api/houses/:houseId/months?year=&month=
// Finds (or lazily creates) the house's expense sheet for a given month and
// returns it with its expenses and each expense's transactions nested.
export async function GET(request: Request, { params }: Params) {
  const { userId, unauthorized } = await requireUserId();
  if (unauthorized) return unauthorized;

  const { houseId } = await params;
  const house = await findOwnedHouse(houseId, userId);
  if (!house) return notFound("House");

  const { searchParams } = new URL(request.url);
  const year = Number(searchParams.get("year"));
  const month = Number(searchParams.get("month"));
  if (!year || !month || month < 1 || month > 12) {
    return badRequest("year and month query params are required");
  }

  const houseMonth = await prisma.houseMonth.upsert({
    where: { houseId_year_month: { houseId, year, month } },
    create: { houseId, year, month },
    update: {},
    include: {
      expenses: {
        orderBy: { createdAt: "asc" },
        include: { transactions: { orderBy: { date: "desc" } } },
      },
    },
  });

  return NextResponse.json(houseMonth);
}
