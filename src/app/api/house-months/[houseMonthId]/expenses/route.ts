import { NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";
import { requireUserId, findOwnedHouseMonth, notFound, badRequest } from "@/lib/api-helpers";
import { expenseSchema } from "@/lib/validations";

type Params = { params: Promise<{ houseMonthId: string }> };

// POST /api/house-months/:houseMonthId/expenses - add an expense entry to a month's sheet
export async function POST(request: Request, { params }: Params) {
  const { userId, unauthorized } = await requireUserId();
  if (unauthorized) return unauthorized;

  const { houseMonthId } = await params;
  const houseMonth = await findOwnedHouseMonth(houseMonthId, userId);
  if (!houseMonth) return notFound("Monthly expense sheet");

  const body = await request.json().catch(() => null);
  if (!body) return badRequest("Invalid request body");

  const parsed = expenseSchema.safeParse(body);
  if (!parsed.success) return badRequest(parsed.error.issues[0]?.message ?? "Invalid input");

  const expense = await prisma.expense.create({
    data: {
      houseMonthId,
      name: parsed.data.name,
      note: parsed.data.note || null,
    },
    include: { transactions: true },
  });

  return NextResponse.json(expense, { status: 201 });
}
