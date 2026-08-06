import { NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";
import { requireUserId, badRequest } from "@/lib/api-helpers";
import { houseSchema } from "@/lib/validations";

// GET /api/houses - list the current user's houses with a room count
export async function GET() {
  const { userId, unauthorized } = await requireUserId();
  if (unauthorized) return unauthorized;

  const houses = await prisma.house.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
    include: { _count: { select: { rooms: true } } },
  });

  return NextResponse.json(houses);
}

// POST /api/houses - create a new house for the current user
export async function POST(request: Request) {
  const { userId, unauthorized } = await requireUserId();
  if (unauthorized) return unauthorized;

  const body = await request.json().catch(() => null);
  if (!body) return badRequest("Invalid request body");

  const parsed = houseSchema.safeParse(body);
  if (!parsed.success) return badRequest(parsed.error.issues[0]?.message ?? "Invalid input");

  const house = await prisma.house.create({
    data: { ...parsed.data, userId },
  });

  return NextResponse.json(house, { status: 201 });
}
