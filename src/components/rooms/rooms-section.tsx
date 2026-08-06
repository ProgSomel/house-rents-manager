"use client";

import useSWR from "swr";
import { Plus, BedDouble } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { RoomFormDialog } from "@/components/rooms/room-form-dialog";
import { RoomCard } from "@/components/rooms/room-card";
import { apiRequest, fetcher } from "@/lib/fetcher";
import type { Room } from "@/types";

export function RoomsSection({ houseId }: { houseId: string }) {
  const key = `/api/houses/${houseId}/rooms`;
  const { data: rooms, isLoading, mutate } = useSWR<Room[]>(key, fetcher);

  const handleDelete = async (roomId: string) => {
    try {
      await apiRequest(`/api/rooms/${roomId}`, "DELETE");
      toast.success("Room deleted");
      mutate((current) => current?.filter((r) => r.id !== roomId), { revalidate: false });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not delete room");
    }
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold text-muted-foreground">Rooms</h3>
        <RoomFormDialog
          houseId={houseId}
          onSaved={() => mutate()}
          trigger={
            <Button variant="outline" size="sm">
              <Plus className="size-3.5" /> Add room
            </Button>
          }
        />
      </div>

      {isLoading && (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-16 rounded-lg" />
          ))}
        </div>
      )}

      {!isLoading && rooms?.length === 0 && (
        <div className="flex flex-col items-center gap-2 rounded-lg border border-dashed py-10 text-center">
          <BedDouble className="size-6 text-muted-foreground" />
          <p className="text-sm text-muted-foreground">No rooms yet. Add the first one.</p>
        </div>
      )}

      {!isLoading && rooms && rooms.length > 0 && (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {rooms.map((room) => (
            <RoomCard
              key={room.id}
              houseId={houseId}
              room={room}
              onUpdated={() => mutate()}
              onDeleted={handleDelete}
            />
          ))}
        </div>
      )}
    </div>
  );
}
