import { Suspense } from "react";

import { RoomDetail } from "@/components/rooms/room-detail";
import { Skeleton } from "@/components/ui/skeleton";

export default async function RoomPage({ params }: PageProps<"/houses/[houseId]/rooms/[roomId]">) {
  const { houseId, roomId } = await params;

  return (
    <Suspense fallback={<Skeleton className="h-96 rounded-xl" />}>
      <RoomDetail houseId={houseId} roomId={roomId} />
    </Suspense>
  );
}
