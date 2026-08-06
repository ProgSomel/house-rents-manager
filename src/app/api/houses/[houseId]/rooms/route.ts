import { NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";
import { requireUserId, findOwnedHouse, notFound, badRequest } from "@/lib/api-helpers";
import { roomSchema } from "@/lib/validations";

type Params = { params: Promise<{ houseId: string }> };

// GET /api/houses/:houseId/rooms - list rooms for a house
export async function GET(_request: Request, { params }: Params) {
  const { userId, unauthorized } = await requireUserId();
  if (unauthorized) return unauthorized;

  const { houseId } = await params;
  const house = await findOwnedHouse(houseId, userId);
  if (!house) return notFound("House");

  const rooms = await prisma.room.findMany({
    where: { houseId },
    orderBy: { createdAt: "asc" },
  });

  return NextResponse.json(rooms);
}

// POST /api/houses/:houseId/rooms - add a room to a house
export async function POST(request: Request, { params }: Params) {
  const { userId, unauthorized } = await requireUserId();
  if (unauthorized) return unauthorized;

  const { houseId } = await params;
  const house = await findOwnedHouse(houseId, userId);
  if (!house) return notFound("House");

  const body = await request.json().catch(() => null);
  if (!body) return badRequest("Invalid request body");

  const parsed = roomSchema.safeParse(body);
  if (!parsed.success) return badRequest(parsed.error.issues[0]?.message ?? "Invalid input");

  const room = await prisma.room.create({
    data: { ...parsed.data, houseId },
  });

  return NextResponse.json(room, { status: 201 });
}
