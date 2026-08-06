"use client";

import { useRouter, usePathname, useSearchParams } from "next/navigation";
import { ChevronLeft, ChevronRight } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { MONTH_NAMES } from "@/lib/calculations";

/** Reads the selected year/month from the URL, defaulting to the current month. */
export function useSelectedMonth() {
  const searchParams = useSearchParams();
  const now = new Date();
  const yearParam = Number(searchParams.get("year"));
  const monthParam = Number(searchParams.get("month"));
  const year = yearParam >= 2000 ? yearParam : now.getFullYear();
  const month = monthParam >= 1 && monthParam <= 12 ? monthParam : now.getMonth() + 1;
  return { year, month };
}

export function MonthSelector() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { year, month } = useSelectedMonth();
  const currentYear = new Date().getFullYear();

  function goTo(nextYear: number, nextMonth: number) {
    const params = new URLSearchParams(searchParams.toString());
    params.set("year", String(nextYear));
    params.set("month", String(nextMonth));
    router.push(`${pathname}?${params.toString()}`);
  }

  function shift(delta: number) {
    const total = year * 12 + (month - 1) + delta;
    goTo(Math.floor(total / 12), (((total % 12) + 12) % 12) + 1);
  }

  const years = new Set(Array.from({ length: 8 }, (_, i) => currentYear + 1 - i));
  years.add(year);

  return (
    <div className="flex items-center gap-1.5">
      <Button variant="outline" size="icon-sm" onClick={() => shift(-1)} aria-label="Previous month">
        <ChevronLeft className="size-4" />
      </Button>

      <Select value={String(month)} onValueChange={(v) => goTo(year, Number(v))}>
        <SelectTrigger className="w-36">
          <SelectValue>{(value: string) => MONTH_NAMES[Number(value) - 1]}</SelectValue>
        </SelectTrigger>
        <SelectContent>
          {MONTH_NAMES.map((name, i) => (
            <SelectItem key={name} value={String(i + 1)}>
              {name}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <Select value={String(year)} onValueChange={(v) => goTo(Number(v), month)}>
        <SelectTrigger className="w-24">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {[...years]
            .sort((a, b) => b - a)
            .map((y) => (
              <SelectItem key={y} value={String(y)}>
                {y}
              </SelectItem>
            ))}
        </SelectContent>
      </Select>

      <Button variant="outline" size="icon-sm" onClick={() => shift(1)} aria-label="Next month">
        <ChevronRight className="size-4" />
      </Button>
    </div>
  );
}
