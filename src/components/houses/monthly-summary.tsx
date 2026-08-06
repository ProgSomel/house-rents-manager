"use client";

import useSWR from "swr";

import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { formatCurrency } from "@/lib/calculations";
import { fetcher } from "@/lib/fetcher";
import { cn } from "@/lib/utils";
import type { MonthSummaryResponse } from "@/types";

export function MonthlySummary({ houseId, year, month }: { houseId: string; year: number; month: number }) {
  const { data, isLoading } = useSWR<MonthSummaryResponse>(
    `/api/houses/${houseId}/summary?year=${year}&month=${month}`,
    fetcher
  );

  const tiles = [
    { label: "Total rent", value: data?.totalRent },
    { label: "Collected", value: data?.totalCollected },
    { label: "Outstanding due", value: data?.totalOutstandingDue, warn: (data?.totalOutstandingDue ?? 0) > 0 },
    { label: "Expenses", value: data?.totalExpenses },
    { label: "Net", value: data?.net, emphasize: true },
  ];

  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
      {tiles.map((tile) => (
        <Card key={tile.label}>
          <CardContent className="px-4 py-3">
            <p className="text-xs text-muted-foreground">{tile.label}</p>
            {isLoading || !data ? (
              <Skeleton className="mt-1.5 h-6 w-20" />
            ) : (
              <p
                className={cn(
                  "mt-0.5 text-lg font-semibold tabular-nums",
                  tile.warn && "text-amber-600 dark:text-amber-500",
                  tile.emphasize && (tile.value ?? 0) < 0 && "text-destructive",
                  tile.emphasize && (tile.value ?? 0) >= 0 && "text-emerald-600 dark:text-emerald-500"
                )}
              >
                {formatCurrency(tile.value ?? 0)}
              </p>
            )}
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
