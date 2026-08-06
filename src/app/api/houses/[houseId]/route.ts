import { NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";
import { requireUserId, findOwnedHouse, notFound, badRequest } from "@/lib/api-helpers";
import { houseSchema } from "@/lib/validations";

type Params = { params: Promise<{ houseId: string }> };

// GET /api/houses/:houseId - a single house with its rooms
export async function GET(_request: Request, { params }: Params) {
  const { userId, unauthorized } = await requireUserId();
  if (unauthorized) return unauthorized;

  const { houseId } = await params;
  const house = await prisma.house.findFirst({
    where: { id: houseId, userId },
    include: { rooms: { orderBy: { createdAt: "asc" } } },
  });
  if (!house) return notFound("House");

  return NextResponse.json(house);
}

// PATCH /api/houses/:houseId - update name/address/electricity rate
export async function PATCH(request: Request, { params }: Params) {
  const { userId, unauthorized } = await requireUserId();
  if (unauthorized) return unauthorized;

  const { houseId } = await params;
  const existing = await findOwnedHouse(houseId, userId);
  if (!existing) return notFound("House");

  const body = await request.json().catch(() => null);
  if (!body) return badRequest("Invalid request body");

  const parsed = houseSchema.safeParse(body);
  if (!parsed.success) return badRequest(parsed.error.issues[0]?.message ?? "Invalid input");

  const house = await prisma.house.update({
    where: { id: houseId },
    data: parsed.data,
  });

  return NextResponse.json(house);
}

// DELETE /api/houses/:houseId - delete a house and everything under it
export async function DELETE(_request: Request, { params }: Params) {
  const { userId, unauthorized } = await requireUserId();
  if (unauthorized) return unauthorized;

  const { houseId } = await params;
  const existing = await findOwnedHouse(houseId, userId);
  if (!existing) return notFound("House");

  await prisma.house.delete({ where: { id: houseId } });

  return NextResponse.json({ success: true });
}
