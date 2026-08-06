"use client";

import { useState } from "react";
import Link from "next/link";
import { MoreVertical, Pencil, Trash2, BedDouble } from "lucide-react";

import { Card, CardAction, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { RoomFormDialog } from "@/components/rooms/room-form-dialog";
import { DeleteConfirmDialog } from "@/components/shared/delete-confirm-dialog";
import { formatCurrency } from "@/lib/calculations";
import type { Room } from "@/types";

export function RoomCard({
  houseId,
  room,
  onUpdated,
  onDeleted,
}: {
  houseId: string;
  room: Room;
  onUpdated: (room: Room) => void;
  onDeleted: (id: string) => void;
}) {
  // See HouseCard for why these dialogs are driven headlessly instead of via a
  // trigger composed onto the DropdownMenuItem.
  const [pendingAction, setPendingAction] = useState<"edit" | "delete" | null>(null);
  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);

  return (
    <Card className="group relative transition-shadow hover:shadow-md">
      <CardHeader>
        <Link href={`/houses/${houseId}/rooms/${room.id}`} className="flex min-w-0 items-center gap-2.5">
          <span className="flex size-8 shrink-0 items-center justify-center rounded-md bg-muted">
            <BedDouble className="size-4 text-muted-foreground" />
          </span>
          <div className="min-w-0">
            <h4 className="truncate text-sm font-medium leading-tight">{room.name}</h4>
            <p className="text-xs text-muted-foreground">Base rent {formatCurrency(room.baseRent)}</p>
          </div>
        </Link>

        <CardAction>
          <DropdownMenu
            onOpenChangeComplete={(open) => {
              if (open || !pendingAction) return;
              if (pendingAction === "edit") setEditOpen(true);
              if (pendingAction === "delete") setDeleteOpen(true);
              setPendingAction(null);
            }}
          >
            <DropdownMenuTrigger
              render={
                <Button variant="ghost" size="icon-sm" className="shrink-0">
                  <MoreVertical className="size-4" />
                </Button>
              }
            />
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => setPendingAction("edit")}>
                <Pencil className="size-4" /> Edit
              </DropdownMenuItem>
              <DropdownMenuItem variant="destructive" onClick={() => setPendingAction("delete")}>
                <Trash2 className="size-4" /> Delete
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </CardAction>
      </CardHeader>
      <CardContent className="text-sm text-muted-foreground">
        <Link href={`/houses/${houseId}/rooms/${room.id}`} className="hover:underline">
          View month-by-month details →
        </Link>
      </CardContent>

      <RoomFormDialog
        houseId={houseId}
        room={room}
        open={editOpen}
        onOpenChange={setEditOpen}
        onSaved={onUpdated}
      />
      <DeleteConfirmDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        title="Delete this room?"
        description={`This will permanently remove "${room.name}" and all of its monthly records.`}
        onConfirm={() => onDeleted(room.id)}
      />
    </Card>
  );
}
