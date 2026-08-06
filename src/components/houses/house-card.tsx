"use client";

import { useState } from "react";
import Link from "next/link";
import { MoreVertical, Pencil, Trash2, MapPin, Bed, Zap } from "lucide-react";

import { Card, CardAction, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { HouseFormDialog } from "@/components/houses/house-form-dialog";
import { DeleteConfirmDialog } from "@/components/shared/delete-confirm-dialog";
import type { House, HouseWithCount } from "@/types";

export function HouseCard({
  house,
  onUpdated,
  onDeleted,
}: {
  house: HouseWithCount;
  onUpdated: (house: House) => void;
  onDeleted: (id: string) => void;
}) {
  // The Edit/Delete dialogs are driven headlessly (no trigger prop) instead of
  // composing their trigger directly onto a DropdownMenuItem: doing that would
  // race the dropdown's own close/focus-return against the dialog opening and
  // immediately dismiss it. Instead we record which action was picked, let the
  // menu finish closing, and only then open the corresponding dialog.
  const [pendingAction, setPendingAction] = useState<"edit" | "delete" | null>(null);
  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);

  return (
    <Card className="group relative transition-shadow hover:shadow-md">
      <CardHeader>
        <Link href={`/houses/${house.id}`} className="min-w-0">
          <h3 className="truncate font-semibold leading-tight">{house.name}</h3>
          <p className="mt-1 flex items-start gap-1 text-sm text-muted-foreground">
            <MapPin className="mt-0.5 size-3.5 shrink-0" />
            <span className="line-clamp-2">{house.address}</span>
          </p>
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

      <CardContent>
        <Link href={`/houses/${house.id}`} className="flex items-center gap-4 text-sm text-muted-foreground">
          <span className="flex items-center gap-1.5">
            <Bed className="size-3.5" />
            {house._count.rooms} {house._count.rooms === 1 ? "room" : "rooms"}
          </span>
          {house.electricityRatePerUnit > 0 && (
            <span className="flex items-center gap-1.5">
              <Zap className="size-3.5" />
              {house.electricityRatePerUnit}/unit
            </span>
          )}
        </Link>
      </CardContent>

      <HouseFormDialog house={house} open={editOpen} onOpenChange={setEditOpen} onSaved={onUpdated} />
      <DeleteConfirmDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        title="Delete this house?"
        description={`This will permanently remove "${house.name}" along with all its rooms, monthly records and expenses.`}
        onConfirm={() => onDeleted(house.id)}
      />
    </Card>
  );
}
