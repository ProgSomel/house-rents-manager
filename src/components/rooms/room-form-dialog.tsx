"use client";

import { useState, type ReactElement } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { FieldError } from "@/components/auth/field-error";
import { apiRequest } from "@/lib/fetcher";
import { roomSchema, type RoomInput } from "@/lib/validations";
import type { Room } from "@/types";

export function RoomFormDialog({
  trigger,
  open: controlledOpen,
  onOpenChange: setControlledOpen,
  houseId,
  room,
  onSaved,
}: {
  /** Omit when driving the dialog headlessly via `open`/`onOpenChange` instead
   * (e.g. from a dropdown menu item, where composing a Dialog trigger directly
   * onto the menu item races with the menu's own close/focus-return). */
  trigger?: ReactElement;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  houseId: string;
  room?: Room;
  onSaved: (room: Room) => void;
}) {
  const isEdit = Boolean(room);
  const [uncontrolledOpen, setUncontrolledOpen] = useState(false);
  const open = controlledOpen ?? uncontrolledOpen;
  const setOpen = setControlledOpen ?? setUncontrolledOpen;
  const [submitting, setSubmitting] = useState(false);
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<RoomInput>({
    resolver: zodResolver(roomSchema),
    defaultValues: { name: room?.name ?? "", baseRent: room?.baseRent ?? 0 },
  });

  const onSubmit = async (values: RoomInput) => {
    setSubmitting(true);
    try {
      const saved = isEdit
        ? await apiRequest<Room>(`/api/rooms/${room!.id}`, "PATCH", values)
        : await apiRequest<Room>(`/api/houses/${houseId}/rooms`, "POST", values);
      toast.success(isEdit ? "Room updated" : "Room added");
      onSaved(saved);
      setOpen(false);
      if (!isEdit) reset();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (next) reset({ name: room?.name ?? "", baseRent: room?.baseRent ?? 0 });
      }}
    >
      {trigger && <DialogTrigger render={trigger} />}
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{isEdit ? "Edit room" : "Add a room"}</DialogTitle>
          <DialogDescription>
            {isEdit ? "Update this room's details." : "Add a room to this house."}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
          <div className="space-y-1.5">
            <Label htmlFor="room-name">Room name</Label>
            <Input id="room-name" placeholder="e.g. Room 1" {...register("name")} />
            <FieldError message={errors.name?.message} />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="room-rent">Base rent</Label>
            <Input
              id="room-rent"
              type="number"
              step="0.01"
              min="0"
              {...register("baseRent", { valueAsNumber: true })}
            />
            <FieldError message={errors.baseRent?.message} />
          </div>

          <DialogFooter>
            <Button type="submit" disabled={submitting}>
              {submitting ? "Saving…" : isEdit ? "Save changes" : "Add room"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
