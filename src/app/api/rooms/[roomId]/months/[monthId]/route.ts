import { NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";
import { requireUserId, findOwnedRoom, notFound, badRequest } from "@/lib/api-helpers";
import { roomMonthSchema } from "@/lib/validations";

type Params = { params: Promise<{ roomId: string; monthId: string }> };

async function getOwnedRoomMonth(roomId: string, monthId: string, userId: string) {
  const room = await findOwnedRoom(roomId, userId);
  if (!room) return { room: null, roomMonth: null };
  const roomMonth = await prisma.roomMonth.findFirst({ where: { id: monthId, roomId } });
  return { room, roomMonth };
}

// GET /api/rooms/:roomId/months/:monthId
export async function GET(_request: Request, { params }: Params) {
  const { userId, unauthorized } = await requireUserId();
  if (unauthorized) return unauthorized;

  const { roomId, monthId } = await params;
  const { room, roomMonth } = await getOwnedRoomMonth(roomId, monthId, userId);
  if (!room) return notFound("Room");
  if (!roomMonth) return notFound("Monthly record");

  return NextResponse.json(roomMonth);
}

// PATCH /api/rooms/:roomId/months/:monthId
export async function PATCH(request: Request, { params }: Params) {
  const { userId, unauthorized } = await requireUserId();
  if (unauthorized) return unauthorized;

  const { roomId, monthId } = await params;
  const { room, roomMonth } = await getOwnedRoomMonth(roomId, monthId, userId);
  if (!room) return notFound("Room");
  if (!roomMonth) return notFound("Monthly record");

  const body = await request.json().catch(() => null);
  if (!body) return badRequest("Invalid request body");

  const parsed = roomMonthSchema.safeParse(body);
  if (!parsed.success) return badRequest(parsed.error.issues[0]?.message ?? "Invalid input");

  const { year, month, ...rest } = parsed.data;

  const updated = await prisma.roomMonth.update({
    where: { id: monthId },
    data: { year, month, ...rest },
  });

  return NextResponse.json(updated);
}

// DELETE /api/rooms/:roomId/months/:monthId
export async function DELETE(_request: Request, { params }: Params) {
  const { userId, unauthorized } = await requireUserId();
  if (unauthorized) return unauthorized;

  const { roomId, monthId } = await params;
  const { room, roomMonth } = await getOwnedRoomMonth(roomId, monthId, userId);
  if (!room) return notFound("Room");
  if (!roomMonth) return notFound("Monthly record");

  await prisma.roomMonth.delete({ where: { id: monthId } });

  return NextResponse.json({ success: true });
}
