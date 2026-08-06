import { NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";
import { requireUserId, findOwnedTransaction, notFound, badRequest } from "@/lib/api-helpers";
import { transactionSchema } from "@/lib/validations";

type Params = { params: Promise<{ transactionId: string }> };

// PATCH /api/transactions/:transactionId - update amount/note/date
export async function PATCH(request: Request, { params }: Params) {
  const { userId, unauthorized } = await requireUserId();
  if (unauthorized) return unauthorized;

  const { transactionId } = await params;
  const existing = await findOwnedTransaction(transactionId, userId);
  if (!existing) return notFound("Transaction");

  const body = await request.json().catch(() => null);
  if (!body) return badRequest("Invalid request body");

  const parsed = transactionSchema.safeParse(body);
  if (!parsed.success) return badRequest(parsed.error.issues[0]?.message ?? "Invalid input");

  const transaction = await prisma.transaction.update({
    where: { id: transactionId },
    data: {
      amount: parsed.data.amount,
      note: parsed.data.note || null,
      ...(parsed.data.date ? { date: parsed.data.date } : {}),
    },
  });

  return NextResponse.json(transaction);
}

// DELETE /api/transactions/:transactionId
export async function DELETE(_request: Request, { params }: Params) {
  const { userId, unauthorized } = await requireUserId();
  if (unauthorized) return unauthorized;

  const { transactionId } = await params;
  const existing = await findOwnedTransaction(transactionId, userId);
  if (!existing) return notFound("Transaction");

  await prisma.transaction.delete({ where: { id: transactionId } });

  return NextResponse.json({ success: true });
}
