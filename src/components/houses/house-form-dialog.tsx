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
import { houseSchema, type HouseInput } from "@/lib/validations";
import type { House } from "@/types";

export function HouseFormDialog({
  trigger,
  open: controlledOpen,
  onOpenChange: setControlledOpen,
  house,
  onSaved,
}: {
  /** Omit when driving the dialog headlessly via `open`/`onOpenChange` instead
   * (e.g. from a dropdown menu item, where composing a Dialog trigger directly
   * onto the menu item races with the menu's own close/focus-return). */
  trigger?: ReactElement;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  house?: House;
  onSaved: (house: House) => void;
}) {
  const isEdit = Boolean(house);
  const [uncontrolledOpen, setUncontrolledOpen] = useState(false);
  const open = controlledOpen ?? uncontrolledOpen;
  const setOpen = setControlledOpen ?? setUncontrolledOpen;
  const [submitting, setSubmitting] = useState(false);
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<HouseInput>({
    resolver: zodResolver(houseSchema),
    defaultValues: {
      name: house?.name ?? "",
      address: house?.address ?? "",
      electricityRatePerUnit: house?.electricityRatePerUnit ?? 0,
    },
  });

  const onSubmit = async (values: HouseInput) => {
    setSubmitting(true);
    try {
      const saved = isEdit
        ? await apiRequest<House>(`/api/houses/${house!.id}`, "PATCH", values)
        : await apiRequest<House>("/api/houses", "POST", values);
      toast.success(isEdit ? "House updated" : "House added");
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
        if (next) reset({ name: house?.name ?? "", address: house?.address ?? "", electricityRatePerUnit: house?.electricityRatePerUnit ?? 0 });
      }}
    >
      {trigger && <DialogTrigger render={trigger} />}
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{isEdit ? "Edit house" : "Add a house"}</DialogTitle>
          <DialogDescription>
            {isEdit
              ? "Update this house's details."
              : "Add a property you manage. You can add rooms to it afterwards."}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
          <div className="space-y-1.5">
            <Label htmlFor="house-name">House name</Label>
            <Input id="house-name" placeholder="e.g. Green Valley House" {...register("name")} />
            <FieldError message={errors.name?.message} />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="house-address">Address</Label>
            <Input id="house-address" placeholder="Street, city" {...register("address")} />
            <FieldError message={errors.address?.message} />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="house-rate">Electricity rate (per unit)</Label>
            <Input
              id="house-rate"
              type="number"
              step="0.01"
              min="0"
              {...register("electricityRatePerUnit", { valueAsNumber: true })}
            />
            <FieldError message={errors.electricityRatePerUnit?.message} />
          </div>

          <DialogFooter>
            <Button type="submit" disabled={submitting}>
              {submitting ? "Saving…" : isEdit ? "Save changes" : "Add house"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
