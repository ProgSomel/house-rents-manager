"use client";

import { useState } from "react";
import { ChevronDown, Pencil, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { ExpenseFormDialog } from "@/components/expenses/expense-form-dialog";
import { TransactionFormDialog } from "@/components/expenses/transaction-form-dialog";
import { DeleteConfirmDialog } from "@/components/shared/delete-confirm-dialog";
import { apiRequest } from "@/lib/fetcher";
import { formatCurrency } from "@/lib/calculations";
import { cn } from "@/lib/utils";
import type { ExpenseWithTransactions, Transaction } from "@/types";

export function ExpenseItem({
  expense,
  onChanged,
  onDeleted,
}: {
  expense: ExpenseWithTransactions;
  onChanged: (expense: ExpenseWithTransactions) => void;
  onDeleted: (expenseId: string) => void;
}) {
  const [expanded, setExpanded] = useState(false);
  const total = expense.transactions.reduce((sum, t) => sum + t.amount, 0);

  const handleDeleteTransaction = async (transactionId: string) => {
    try {
      await apiRequest(`/api/transactions/${transactionId}`, "DELETE");
      toast.success("Transaction deleted");
      onChanged({
        ...expense,
        transactions: expense.transactions.filter((t) => t.id !== transactionId),
      });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not delete transaction");
    }
  };

  const handleTransactionSaved = (transaction: Transaction) => {
    const exists = expense.transactions.some((t) => t.id === transaction.id);
    onChanged({
      ...expense,
      transactions: exists
        ? expense.transactions.map((t) => (t.id === transaction.id ? transaction : t))
        : [transaction, ...expense.transactions],
    });
  };

  return (
    <div className="rounded-lg border">
      <button
        type="button"
        onClick={() => setExpanded((v) => !v)}
        className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left"
      >
        <div className="min-w-0">
          <p className="truncate text-sm font-medium">{expense.name}</p>
          {expense.note && <p className="truncate text-xs text-muted-foreground">{expense.note}</p>}
        </div>
        <div className="flex shrink-0 items-center gap-3">
          <span className="text-sm font-semibold">{formatCurrency(total)}</span>
          <ChevronDown className={cn("size-4 text-muted-foreground transition-transform", expanded && "rotate-180")} />
        </div>
      </button>

      {expanded && (
        <div className="border-t px-4 py-3">
          <div className="mb-3 flex items-center justify-end gap-2">
            <ExpenseFormDialog
              houseMonthId={expense.houseMonthId}
              expense={expense}
              onSaved={onChanged}
              trigger={
                <Button variant="outline" size="sm">
                  <Pencil className="size-3.5" /> Edit
                </Button>
              }
            />
            <DeleteConfirmDialog
              title="Delete this expense?"
              description={`This will permanently remove "${expense.name}" and its transactions.`}
              onConfirm={() => onDeleted(expense.id)}
              trigger={
                <Button variant="outline" size="sm" className="text-destructive hover:text-destructive">
                  <Trash2 className="size-3.5" /> Delete
                </Button>
              }
            />
            <TransactionFormDialog
              expenseId={expense.id}
              onSaved={handleTransactionSaved}
              trigger={
                <Button size="sm">
                  <Plus className="size-3.5" /> Add transaction
                </Button>
              }
            />
          </div>

          {expense.transactions.length === 0 ? (
            <p className="py-4 text-center text-sm text-muted-foreground">No transactions yet.</p>
          ) : (
            <ul className="space-y-1">
              {expense.transactions.map((t, i) => (
                <li key={t.id}>
                  {i > 0 && <Separator className="my-1" />}
                  <div className="flex items-center justify-between gap-3 py-1.5">
                    <div className="min-w-0">
                      <p className="text-sm">{new Date(t.date).toLocaleDateString()}</p>
                      {t.note && <p className="truncate text-xs text-muted-foreground">{t.note}</p>}
                    </div>
                    <div className="flex shrink-0 items-center gap-1">
                      <span className="text-sm font-medium">{formatCurrency(t.amount)}</span>
                      <TransactionFormDialog
                        expenseId={expense.id}
                        transaction={t}
                        onSaved={handleTransactionSaved}
                        trigger={
                          <Button variant="ghost" size="icon-sm">
                            <Pencil className="size-3.5" />
                          </Button>
                        }
                      />
                      <DeleteConfirmDialog
                        title="Delete this transaction?"
                        description="This action cannot be undone."
                        onConfirm={() => handleDeleteTransaction(t.id)}
                        trigger={
                          <Button variant="ghost" size="icon-sm" className="text-destructive hover:text-destructive">
                            <Trash2 className="size-3.5" />
                          </Button>
                        }
                      />
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
