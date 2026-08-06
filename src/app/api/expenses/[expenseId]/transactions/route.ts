import { NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";
import { requireUserId, findOwnedExpense, notFound, badRequest } from "@/lib/api-helpers";
import { transactionSchema } from "@/lib/validations";

type Params = { params: Promise<{ expenseId: string }> };

// GET /api/expenses/:expenseId/transactions - list transactions under an expense
export async function GET(_request: Request, { params }: Params) {
  const { userId, unauthorized } = await requireUserId();
  if (unauthorized) return unauthorized;

  const { expenseId } = await params;
  const expense = await findOwnedExpense(expenseId, userId);
  if (!expense) return notFound("Expense");

  const transactions = await prisma.transaction.findMany({
    where: { expenseId },
    orderBy: { date: "desc" },
  });

  return NextResponse.json(transactions);
}

// POST /api/expenses/:expenseId/transactions - add a transaction under an expense
export async function POST(request: Request, { params }: Params) {
  const { userId, unauthorized } = await requireUserId();
  if (unauthorized) return unauthorized;

  const { expenseId } = await params;
  const expense = await findOwnedExpense(expenseId, userId);
  if (!expense) return notFound("Expense");

  const body = await request.json().catch(() => null);
  if (!body) return badRequest("Invalid request body");

  const parsed = transactionSchema.safeParse(body);
  if (!parsed.success) return badRequest(parsed.error.issues[0]?.message ?? "Invalid input");

  const transaction = await prisma.transaction.create({
    data: {
      expenseId,
      amount: parsed.data.amount,
      note: parsed.data.note || null,
      date: parsed.data.date ?? new Date(),
    },
  });

  return NextResponse.json(transaction, { status: 201 });
}
