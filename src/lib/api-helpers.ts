import { NextResponse } from "next/server";

import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

/** Resolves the current session's user id, or a ready-to-return 401 response. */
export async function requireUserId(): Promise<
  { userId: string; unauthorized?: undefined } | { userId?: undefined; unauthorized: NextResponse }
> {
  const session = await auth();
  const userId = session?.user?.id;
  if (!userId) {
    return { unauthorized: NextResponse.json({ error: "Unauthorized" }, { status: 401 }) };
  }
  return { userId };
}

export const notFound = (what: string) =>
  NextResponse.json({ error: `${what} not found` }, { status: 404 });

/** Fetches a house and confirms it belongs to userId. Returns null otherwise. */
export async function findOwnedHouse(houseId: string, userId: string) {
  return prisma.house.findFirst({ where: { id: houseId, userId } });
}

/** Fetches a room together with its parent house, confirming house.userId === userId. */
export async function findOwnedRoom(roomId: string, userId: string) {
  const room = await prisma.room.findFirst({
    where: { id: roomId, house: { userId } },
    include: { house: true },
  });
  return room;
}

/** Fetches a house-month together with its parent house, confirming ownership. */
export async function findOwnedHouseMonth(houseMonthId: string, userId: string) {
  return prisma.houseMonth.findFirst({
    where: { id: houseMonthId, house: { userId } },
    include: { house: true },
  });
}

/** Fetches an expense together with its house-month and house, confirming ownership. */
export async function findOwnedExpense(expenseId: string, userId: string) {
  return prisma.expense.findFirst({
    where: { id: expenseId, houseMonth: { house: { userId } } },
    include: { houseMonth: { include: { house: true } } },
  });
}

/** Fetches a transaction together with its expense chain, confirming ownership. */
export async function findOwnedTransaction(transactionId: string, userId: string) {
  return prisma.transaction.findFirst({
    where: { id: transactionId, expense: { houseMonth: { house: { userId } } } },
    include: { expense: true },
  });
}

export function badRequest(message: string) {
  return NextResponse.json({ error: message }, { status: 400 });
}
