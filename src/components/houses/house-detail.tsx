"use client";

import useSWR from "swr";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, MapPin, Pencil, Trash2, Zap } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Separator } from "@/components/ui/separator";
import { HouseFormDialog } from "@/components/houses/house-form-dialog";
import { MonthlySummary } from "@/components/houses/monthly-summary";
import { DeleteConfirmDialog } from "@/components/shared/delete-confirm-dialog";
import { RoomsSection } from "@/components/rooms/rooms-section";
import { ExpensesSection } from "@/components/expenses/expenses-section";
import { MonthSelector, useSelectedMonth } from "@/components/shared/month-selector";
import { apiRequest, fetcher } from "@/lib/fetcher";
import type { House } from "@/types";

export function HouseDetail({ houseId }: { houseId: string }) {
  const router = useRouter();
  const { data: house, isLoading, mutate } = useSWR<House>(`/api/houses/${houseId}`, fetcher);
  const { year, month } = useSelectedMonth();

  const handleDelete = async () => {
    try {
      await apiRequest(`/api/houses/${houseId}`, "DELETE");
      toast.success("House deleted");
      router.push("/");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not delete house");
    }
  };

  if (isLoading || !house) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-64" />
        <Skeleton className="h-24 rounded-xl" />
        <Skeleton className="h-40 rounded-xl" />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div>
        <Link href="/" className="mb-3 inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground">
          <ArrowLeft className="size-3.5" /> All houses
        </Link>

        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h1 className="text-xl font-semibold">{house.name}</h1>
            <p className="mt-1 flex items-center gap-1.5 text-sm text-muted-foreground">
              <MapPin className="size-3.5" /> {house.address}
            </p>
            {house.electricityRatePerUnit > 0 && (
              <p className="mt-1 flex items-center gap-1.5 text-sm text-muted-foreground">
                <Zap className="size-3.5" /> {house.electricityRatePerUnit} per electricity unit
              </p>
            )}
          </div>

          <div className="flex items-center gap-2">
            <HouseFormDialog
              house={house}
              onSaved={(updated) => mutate(updated, { revalidate: false })}
              trigger={
                <Button variant="outline" size="sm">
                  <Pencil className="size-3.5" /> Edit
                </Button>
              }
            />
            <DeleteConfirmDialog
              title="Delete this house?"
              description={`This will permanently remove "${house.name}" along with all its rooms, monthly records and expenses.`}
              onConfirm={handleDelete}
              trigger={
                <Button variant="outline" size="sm" className="text-destructive hover:text-destructive">
                  <Trash2 className="size-3.5" /> Delete
                </Button>
              }
            />
          </div>
        </div>
      </div>

      <RoomsSection houseId={houseId} />

      <Separator />

      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-semibold">Monthly overview</h2>
          <MonthSelector />
        </div>

        <MonthlySummary houseId={houseId} year={year} month={month} />

        <ExpensesSection houseId={houseId} year={year} month={month} />
      </div>
    </div>
  );
}
