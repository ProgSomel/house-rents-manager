import { NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";
import { requireUserId, findOwnedRoom, notFound, badRequest } from "@/lib/api-helpers";
import { roomSchema } from "@/lib/validations";

type Params = { params: Promise<{ roomId: string }> };

// GET /api/rooms/:roomId - a single room with its parent house
export async function GET(_request: Request, { params }: Params) {
  const { userId, unauthorized } = await requireUserId();
  if (unauthorized) return unauthorized;

  const { roomId } = await params;
  const room = await findOwnedRoom(roomId, userId);
  if (!room) return notFound("Room");

  return NextResponse.json(room);
}

// PATCH /api/rooms/:roomId - update name/base rent
export async function PATCH(request: Request, { params }: Params) {
  const { userId, unauthorized } = await requireUserId();
  if (unauthorized) return unauthorized;

  const { roomId } = await params;
  const existing = await findOwnedRoom(roomId, userId);
  if (!existing) return notFound("Room");

  const body = await request.json().catch(() => null);
  if (!body) return badRequest("Invalid request body");

  const parsed = roomSchema.safeParse(body);
  if (!parsed.success) return badRequest(parsed.error.issues[0]?.message ?? "Invalid input");

  const room = await prisma.room.update({ where: { id: roomId }, data: parsed.data });

  return NextResponse.json(room);
}

// DELETE /api/rooms/:roomId - delete a room and its monthly records
export async function DELETE(_request: Request, { params }: Params) {
  const { userId, unauthorized } = await requireUserId();
  if (unauthorized) return unauthorized;

  const { roomId } = await params;
  const existing = await findOwnedRoom(roomId, userId);
  if (!existing) return notFound("Room");

  await prisma.room.delete({ where: { id: roomId } });

  return NextResponse.json({ success: true });
}
