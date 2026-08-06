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
import { expenseSchema, type ExpenseInput } from "@/lib/validations";
import type { Expense, ExpenseWithTransactions } from "@/types";

export function ExpenseFormDialog({
  trigger,
  open: controlledOpen,
  onOpenChange: setControlledOpen,
  houseMonthId,
  expense,
  onSaved,
}: {
  /** Omit when driving the dialog headlessly via `open`/`onOpenChange` instead
   * (e.g. from a dropdown menu item, where composing a Dialog trigger directly
   * onto the menu item races with the menu's own close/focus-return). */
  trigger?: ReactElement;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  houseMonthId: string;
  expense?: Expense;
  onSaved: (expense: ExpenseWithTransactions) => void;
}) {
  const isEdit = Boolean(expense);
  const [uncontrolledOpen, setUncontrolledOpen] = useState(false);
  const open = controlledOpen ?? uncontrolledOpen;
  const setOpen = setControlledOpen ?? setUncontrolledOpen;
  const [submitting, setSubmitting] = useState(false);
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ExpenseInput>({
    resolver: zodResolver(expenseSchema),
    defaultValues: { name: expense?.name ?? "", note: expense?.note ?? "" },
  });

  const onSubmit = async (values: ExpenseInput) => {
    setSubmitting(true);
    try {
      const saved = isEdit
        ? await apiRequest<ExpenseWithTransactions>(`/api/expenses/${expense!.id}`, "PATCH", values)
        : await apiRequest<ExpenseWithTransactions>(
            `/api/house-months/${houseMonthId}/expenses`,
            "POST",
            values
          );
      toast.success(isEdit ? "Expense updated" : "Expense added");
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
        if (next) reset({ name: expense?.name ?? "", note: expense?.note ?? "" });
      }}
    >
      {trigger && <DialogTrigger render={trigger} />}
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{isEdit ? "Edit expense" : "Add an expense"}</DialogTitle>
          <DialogDescription>
            An expense category for this month, e.g. &quot;Repairs&quot; or &quot;Maintenance&quot;.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
          <div className="space-y-1.5">
            <Label htmlFor="expense-name">Expense name</Label>
            <Input id="expense-name" placeholder="e.g. Repairs" {...register("name")} />
            <FieldError message={errors.name?.message} />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="expense-note">Note (optional)</Label>
            <Input id="expense-note" placeholder="Short note" {...register("note")} />
            <FieldError message={errors.note?.message} />
          </div>

          <DialogFooter>
            <Button type="submit" disabled={submitting}>
              {submitting ? "Saving…" : isEdit ? "Save changes" : "Add expense"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
