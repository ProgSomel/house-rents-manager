"use client";

import useSWR from "swr";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Pencil, Trash2 } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Card, CardAction, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Separator } from "@/components/ui/separator";
import { RoomFormDialog } from "@/components/rooms/room-form-dialog";
import { DeleteConfirmDialog } from "@/components/shared/delete-confirm-dialog";
import { MonthSelector, useSelectedMonth } from "@/components/shared/month-selector";
import { RoomMonthForm } from "@/components/room-month/room-month-form";
import { RoomMonthHistory } from "@/components/room-month/room-month-history";
import { apiRequest, fetcher } from "@/lib/fetcher";
import { formatCurrency } from "@/lib/calculations";
import type { RoomMonthDefaults, RoomMonth, RoomWithHouse } from "@/types";

export function RoomDetail({ houseId, roomId }: { houseId: string; roomId: string }) {
  const router = useRouter();
  const { year, month } = useSelectedMonth();

  const {
    data: room,
    isLoading: roomLoading,
    mutate: mutateRoom,
  } = useSWR<RoomWithHouse>(`/api/rooms/${roomId}`, fetcher);
  const {
    data: months,
    isLoading: monthsLoading,
    mutate: mutateMonths,
  } = useSWR<RoomMonth[]>(`/api/rooms/${roomId}/months`, fetcher);

  const existing = months?.find((rm) => rm.year === year && rm.month === month);

  const needsDefaults = !monthsLoading && !existing;
  const { data: defaults, isLoading: defaultsLoading } = useSWR<RoomMonthDefaults>(
    needsDefaults ? `/api/rooms/${roomId}/months/defaults?year=${year}&month=${month}` : null,
    fetcher
  );

  const handleDeleteRoom = async () => {
    try {
      await apiRequest(`/api/rooms/${roomId}`, "DELETE");
      toast.success("Room deleted");
      router.push(`/houses/${houseId}`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not delete room");
    }
  };

  const handleMonthSaved = (roomMonth: RoomMonth) => {
    mutateMonths(
      (current) =>
        current
          ? current.some((rm) => rm.id === roomMonth.id)
            ? current.map((rm) => (rm.id === roomMonth.id ? roomMonth : rm))
            : [roomMonth, ...current]
          : [roomMonth],
      { revalidate: false }
    );
  };

  const handleMonthDeleted = () => {
    mutateMonths((current) => current?.filter((rm) => rm.id !== existing?.id), { revalidate: false });
  };

  if (roomLoading || !room) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-64" />
        <Skeleton className="h-64 rounded-xl" />
      </div>
    );
  }

  const formReady = Boolean(existing) || (needsDefaults && !defaultsLoading && Boolean(defaults));

  return (
    <div className="space-y-8">
      <div>
        <Link
          href={`/houses/${houseId}`}
          className="mb-3 inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="size-3.5" /> {room.house.name}
        </Link>

        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h1 className="text-xl font-semibold">{room.name}</h1>
            <p className="mt-1 text-sm text-muted-foreground">Base rent {formatCurrency(room.baseRent)}</p>
          </div>

          <div className="flex items-center gap-2">
            <RoomFormDialog
              houseId={houseId}
              room={room}
              onSaved={(updated) => mutateRoom({ ...room, ...updated }, { revalidate: false })}
              trigger={
                <Button variant="outline" size="sm">
                  <Pencil className="size-3.5" /> Edit
                </Button>
              }
            />
            <DeleteConfirmDialog
              title="Delete this room?"
              description={`This will permanently remove "${room.name}" and all of its monthly records.`}
              onConfirm={handleDeleteRoom}
              trigger={
                <Button variant="outline" size="sm" className="text-destructive hover:text-destructive">
                  <Trash2 className="size-3.5" /> Delete
                </Button>
              }
            />
          </div>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Monthly record</CardTitle>
          <CardAction>
            <MonthSelector />
          </CardAction>
        </CardHeader>
        <CardContent>
          {formReady ? (
            <RoomMonthForm
              key={`${year}-${month}-${existing?.id ?? "new"}`}
              roomId={roomId}
              year={year}
              month={month}
              electricityRatePerUnit={room.house.electricityRatePerUnit}
              existing={existing}
              defaultValues={
                existing
                  ? { rentAmount: existing.rentAmount, previousUnits: existing.previousUnits, dueAmount: existing.dueAmount }
                  : defaults ?? { rentAmount: room.baseRent, previousUnits: 0, dueAmount: 0 }
              }
              onSaved={handleMonthSaved}
              onDeleted={handleMonthDeleted}
            />
          ) : (
            <Skeleton className="h-64 rounded-lg" />
          )}
        </CardContent>
      </Card>

      <Separator />

      <div className="space-y-3">
        <h2 className="font-semibold">Month-by-month history</h2>
        {monthsLoading ? (
          <Skeleton className="h-40 rounded-lg" />
        ) : (
          <RoomMonthHistory
            roomMonths={months ?? []}
            electricityRatePerUnit={room.house.electricityRatePerUnit}
            selectedYear={year}
            selectedMonth={month}
          />
        )}
      </div>
    </div>
  );
}
