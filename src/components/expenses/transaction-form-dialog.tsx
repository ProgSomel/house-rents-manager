"use client";

import { useState, type ReactElement } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { z } from "zod";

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
import type { Transaction } from "@/types";

// Amount/note are validated through react-hook-form + zod; the date picker is
// kept as plain local state so it never has to flow through zod's date
// coercion inside a typed RHF form (see lib/validations.ts for why).
const amountNoteSchema = z.object({
  amount: z.number().positive("Amount must be greater than 0"),
  note: z.string().trim().max(500).optional().or(z.literal("")),
});
type AmountNoteInput = z.infer<typeof amountNoteSchema>;

function toDateInputValue(date?: Date | string) {
  const d = date ? new Date(date) : new Date();
  return d.toISOString().slice(0, 10);
}

export function TransactionFormDialog({
  trigger,
  open: controlledOpen,
  onOpenChange: setControlledOpen,
  expenseId,
  transaction,
  onSaved,
}: {
  /** Omit when driving the dialog headlessly via `open`/`onOpenChange` instead
   * (e.g. from a dropdown menu item, where composing a Dialog trigger directly
   * onto the menu item races with the menu's own close/focus-return). */
  trigger?: ReactElement;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  expenseId: string;
  transaction?: Transaction;
  onSaved: (transaction: Transaction) => void;
}) {
  const isEdit = Boolean(transaction);
  const [uncontrolledOpen, setUncontrolledOpen] = useState(false);
  const open = controlledOpen ?? uncontrolledOpen;
  const setOpen = setControlledOpen ?? setUncontrolledOpen;
  const [submitting, setSubmitting] = useState(false);
  const [date, setDate] = useState(() => toDateInputValue(transaction?.date));
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<AmountNoteInput>({
    resolver: zodResolver(amountNoteSchema),
    defaultValues: { amount: transaction?.amount ?? 0, note: transaction?.note ?? "" },
  });

  const onSubmit = async (values: AmountNoteInput) => {
    setSubmitting(true);
    try {
      const payload = { ...values, date: new Date(date).toISOString() };
      const saved = isEdit
        ? await apiRequest<Transaction>(`/api/transactions/${transaction!.id}`, "PATCH", payload)
        : await apiRequest<Transaction>(`/api/expenses/${expenseId}/transactions`, "POST", payload);
      toast.success(isEdit ? "Transaction updated" : "Transaction added");
      onSaved(saved);
      setOpen(false);
      if (!isEdit) {
        reset({ amount: 0, note: "" });
        setDate(toDateInputValue());
      }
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
        if (next) {
          reset({ amount: transaction?.amount ?? 0, note: transaction?.note ?? "" });
          setDate(toDateInputValue(transaction?.date));
        }
      }}
    >
      {trigger && <DialogTrigger render={trigger} />}
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{isEdit ? "Edit transaction" : "Add a transaction"}</DialogTitle>
          <DialogDescription>Record a payment under this expense.</DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
          <div className="space-y-1.5">
            <Label htmlFor="txn-amount">Amount</Label>
            <Input
              id="txn-amount"
              type="number"
              step="0.01"
              min="0"
              {...register("amount", { valueAsNumber: true })}
            />
            <FieldError message={errors.amount?.message} />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="txn-date">Date</Label>
            <Input id="txn-date" type="date" value={date} onChange={(e) => setDate(e.target.value)} />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="txn-note">Note (optional)</Label>
            <Input id="txn-note" placeholder="Short note" {...register("note")} />
            <FieldError message={errors.note?.message} />
          </div>

          <DialogFooter>
            <Button type="submit" disabled={submitting}>
              {submitting ? "Saving…" : isEdit ? "Save changes" : "Add transaction"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
