import { NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";
import { requireUserId, findOwnedExpense, notFound, badRequest } from "@/lib/api-helpers";
import { expenseSchema } from "@/lib/validations";

type Params = { params: Promise<{ expenseId: string }> };

// PATCH /api/expenses/:expenseId - rename an expense / update its note
export async function PATCH(request: Request, { params }: Params) {
  const { userId, unauthorized } = await requireUserId();
  if (unauthorized) return unauthorized;

  const { expenseId } = await params;
  const existing = await findOwnedExpense(expenseId, userId);
  if (!existing) return notFound("Expense");

  const body = await request.json().catch(() => null);
  if (!body) return badRequest("Invalid request body");

  const parsed = expenseSchema.safeParse(body);
  if (!parsed.success) return badRequest(parsed.error.issues[0]?.message ?? "Invalid input");

  const expense = await prisma.expense.update({
    where: { id: expenseId },
    data: { name: parsed.data.name, note: parsed.data.note || null },
  });

  return NextResponse.json(expense);
}

// DELETE /api/expenses/:expenseId - remove an expense and its transactions
export async function DELETE(_request: Request, { params }: Params) {
  const { userId, unauthorized } = await requireUserId();
  if (unauthorized) return unauthorized;

  const { expenseId } = await params;
  const existing = await findOwnedExpense(expenseId, userId);
  if (!existing) return notFound("Expense");

  await prisma.expense.delete({ where: { id: expenseId } });

  return NextResponse.json({ success: true });
}
