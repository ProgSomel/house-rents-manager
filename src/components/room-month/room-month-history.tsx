"use client";

import { useRouter, usePathname } from "next/navigation";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { computeRoomMonth, formatCurrency, MONTH_NAMES } from "@/lib/calculations";
import { cn } from "@/lib/utils";
import type { RoomMonth } from "@/types";

export function RoomMonthHistory({
  roomMonths,
  electricityRatePerUnit,
  selectedYear,
  selectedMonth,
}: {
  roomMonths: RoomMonth[];
  electricityRatePerUnit: number;
  selectedYear: number;
  selectedMonth: number;
}) {
  const router = useRouter();
  const pathname = usePathname();

  if (roomMonths.length === 0) {
    return (
      <div className="rounded-lg border border-dashed py-10 text-center text-sm text-muted-foreground">
        No monthly records yet.
      </div>
    );
  }

  return (
    <div className="overflow-x-auto rounded-lg border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Month</TableHead>
            <TableHead className="text-right">Rent</TableHead>
            <TableHead className="text-right">Usage</TableHead>
            <TableHead className="text-right">Electricity</TableHead>
            <TableHead className="text-right">Garbage</TableHead>
            <TableHead className="text-right">Due</TableHead>
            <TableHead className="text-right">Paid</TableHead>
            <TableHead className="text-right">Total payable</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {roomMonths.map((rm) => {
            const computed = computeRoomMonth(rm, electricityRatePerUnit);
            const isSelected = rm.year === selectedYear && rm.month === selectedMonth;
            return (
              <TableRow
                key={rm.id}
                className={cn("cursor-pointer", isSelected && "bg-muted/60")}
                onClick={() => {
                  const params = new URLSearchParams({ year: String(rm.year), month: String(rm.month) });
                  router.push(`${pathname}?${params.toString()}`);
                }}
              >
                <TableCell className="font-medium">
                  {MONTH_NAMES[rm.month - 1]} {rm.year}
                </TableCell>
                <TableCell className="text-right tabular-nums">{formatCurrency(rm.rentAmount)}</TableCell>
                <TableCell className="text-right tabular-nums">{computed.unitUsage}</TableCell>
                <TableCell className="text-right tabular-nums">{formatCurrency(computed.electricityBill)}</TableCell>
                <TableCell className="text-right tabular-nums">{formatCurrency(rm.garbageBill)}</TableCell>
                <TableCell className="text-right tabular-nums">{formatCurrency(rm.dueAmount)}</TableCell>
                <TableCell className="text-right tabular-nums">{formatCurrency(rm.paidAmount)}</TableCell>
                <TableCell className="text-right font-semibold tabular-nums">
                  {formatCurrency(computed.totalPayable)}
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </div>
  );
}
