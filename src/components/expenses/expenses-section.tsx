"use client";

import useSWR from "swr";
import { Plus, Receipt } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ExpenseFormDialog } from "@/components/expenses/expense-form-dialog";
import { ExpenseItem } from "@/components/expenses/expense-item";
import { apiRequest, fetcher } from "@/lib/fetcher";
import type { ExpenseWithTransactions, HouseMonthWithExpenses } from "@/types";

export function ExpensesSection({
  houseId,
  year,
  month,
}: {
  houseId: string;
  year: number;
  month: number;
}) {
  const key = `/api/houses/${houseId}/months?year=${year}&month=${month}`;
  const { data: houseMonth, isLoading, mutate } = useSWR<HouseMonthWithExpenses>(key, fetcher);

  const handleExpenseChanged = (expense: ExpenseWithTransactions) => {
    mutate(
      (current) =>
        current && {
          ...current,
          expenses: current.expenses.some((e) => e.id === expense.id)
            ? current.expenses.map((e) => (e.id === expense.id ? expense : e))
            : [...current.expenses, expense],
        },
      { revalidate: false }
    );
  };

  const handleExpenseDeleted = async (expenseId: string) => {
    try {
      await apiRequest(`/api/expenses/${expenseId}`, "DELETE");
      toast.success("Expense deleted");
      mutate(
        (current) => current && { ...current, expenses: current.expenses.filter((e) => e.id !== expenseId) },
        { revalidate: false }
      );
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not delete expense");
    }
  };

  if (isLoading || !houseMonth) {
    return (
      <div className="space-y-2">
        <Skeleton className="h-14 rounded-lg" />
        <Skeleton className="h-14 rounded-lg" />
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold text-muted-foreground">Expenses</h3>
        <ExpenseFormDialog
          houseMonthId={houseMonth.id}
          onSaved={handleExpenseChanged}
          trigger={
            <Button variant="outline" size="sm">
              <Plus className="size-3.5" /> Add expense
            </Button>
          }
        />
      </div>

      {houseMonth.expenses.length === 0 ? (
        <div className="flex flex-col items-center gap-2 rounded-lg border border-dashed py-10 text-center">
          <Receipt className="size-6 text-muted-foreground" />
          <p className="text-sm text-muted-foreground">No expenses recorded for this month.</p>
        </div>
      ) : (
        <div className="space-y-2">
          {houseMonth.expenses.map((expense) => (
            <ExpenseItem
              key={expense.id}
              expense={expense}
              onChanged={handleExpenseChanged}
              onDeleted={handleExpenseDeleted}
            />
          ))}
        </div>
      )}
    </div>
  );
}
