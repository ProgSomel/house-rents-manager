"use client";

import { useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { FieldError } from "@/components/auth/field-error";
import { DeleteConfirmDialog } from "@/components/shared/delete-confirm-dialog";
import { apiRequest } from "@/lib/fetcher";
import { computeRoomMonth, formatCurrency } from "@/lib/calculations";
import { roomMonthSchema, type RoomMonthFormInput } from "@/lib/validations";
import type { RoomMonth } from "@/types";

export function RoomMonthForm({
  roomId,
  year,
  month,
  electricityRatePerUnit,
  existing,
  defaultValues,
  onSaved,
  onDeleted,
}: {
  roomId: string;
  year: number;
  month: number;
  electricityRatePerUnit: number;
  existing?: RoomMonth;
  defaultValues: { rentAmount: number; previousUnits: number; dueAmount: number };
  onSaved: (roomMonth: RoomMonth) => void;
  onDeleted: () => void;
}) {
  const [submitting, setSubmitting] = useState(false);
  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
  } = useForm<RoomMonthFormInput>({
    resolver: zodResolver(roomMonthSchema),
    defaultValues: {
      year,
      month,
      rentAmount: existing?.rentAmount ?? defaultValues.rentAmount,
      previousUnits: existing?.previousUnits ?? defaultValues.previousUnits,
      currentUnits: existing?.currentUnits ?? defaultValues.previousUnits,
      garbageBill: existing?.garbageBill ?? 0,
      dueAmount: existing?.dueAmount ?? defaultValues.dueAmount,
      paidAmount: existing?.paidAmount ?? 0,
    },
  });

  const watched = useWatch({ control });
  const computed = computeRoomMonth(
    {
      rentAmount: watched.rentAmount ?? 0,
      previousUnits: watched.previousUnits ?? 0,
      currentUnits: watched.currentUnits ?? 0,
      garbageBill: watched.garbageBill ?? 0,
      dueAmount: watched.dueAmount ?? 0,
      paidAmount: watched.paidAmount ?? 0,
    },
    electricityRatePerUnit
  );

  const onSubmit = async (values: RoomMonthFormInput) => {
    setSubmitting(true);
    try {
      const saved = await apiRequest<RoomMonth>(`/api/rooms/${roomId}/months`, "POST", values);
      toast.success("Monthly record saved");
      onSaved(saved);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!existing) return;
    try {
      await apiRequest(`/api/rooms/${roomId}/months/${existing.id}`, "DELETE");
      toast.success("Monthly record deleted");
      onDeleted();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not delete record");
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
        <div className="space-y-1.5">
          <Label htmlFor="rm-rent">Rent amount</Label>
          <Input id="rm-rent" type="number" step="0.01" {...register("rentAmount", { valueAsNumber: true })} />
          <FieldError message={errors.rentAmount?.message} />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="rm-prev-units">Previous units</Label>
          <Input id="rm-prev-units" type="number" step="0.01" {...register("previousUnits", { valueAsNumber: true })} />
          <FieldError message={errors.previousUnits?.message} />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="rm-current-units">Current units</Label>
          <Input id="rm-current-units" type="number" step="0.01" {...register("currentUnits", { valueAsNumber: true })} />
          <FieldError message={errors.currentUnits?.message} />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="rm-garbage">Garbage bill</Label>
          <Input id="rm-garbage" type="number" step="0.01" {...register("garbageBill", { valueAsNumber: true })} />
          <FieldError message={errors.garbageBill?.message} />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="rm-due">Due amount (carried over)</Label>
          <Input id="rm-due" type="number" step="0.01" {...register("dueAmount", { valueAsNumber: true })} />
          <FieldError message={errors.dueAmount?.message} />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="rm-paid">Paid amount</Label>
          <Input id="rm-paid" type="number" step="0.01" {...register("paidAmount", { valueAsNumber: true })} />
          <FieldError message={errors.paidAmount?.message} />
        </div>
      </div>

      <Card className="bg-muted/40">
        <CardContent className="grid grid-cols-2 gap-4 px-4 py-3 sm:grid-cols-3">
          <div>
            <p className="text-xs text-muted-foreground">Unit usage</p>
            <p className="font-semibold tabular-nums">{computed.unitUsage}</p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Electricity bill</p>
            <p className="font-semibold tabular-nums">{formatCurrency(computed.electricityBill)}</p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Total payable</p>
            <p className="font-semibold tabular-nums">{formatCurrency(computed.totalPayable)}</p>
          </div>
        </CardContent>
      </Card>

      <div className="flex items-center gap-2">
        <Button type="submit" disabled={submitting}>
          {submitting ? "Saving…" : existing ? "Save changes" : "Save record"}
        </Button>
        {existing && (
          <DeleteConfirmDialog
            title="Delete this month's record?"
            description="This will remove the rent, electricity and payment record for this month."
            onConfirm={handleDelete}
            trigger={
              <Button type="button" variant="outline" className="text-destructive hover:text-destructive">
                <Trash2 className="size-3.5" /> Delete
              </Button>
            }
          />
        )}
      </div>
    </form>
  );
}
