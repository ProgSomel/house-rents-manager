// Pure calculation helpers shared by API routes (server) and forms (client)
// so the displayed numbers can never drift from what gets persisted.

export interface RoomMonthInputs {
  rentAmount: number;
  previousUnits: number;
  currentUnits: number;
  garbageBill: number;
  dueAmount: number;
  paidAmount: number;
}

export interface RoomMonthComputed {
  unitUsage: number;
  electricityBill: number;
  totalPayable: number;
}

/** Units consumed this month = current meter reading - previous meter reading. */
export function unitUsage(currentUnits: number, previousUnits: number): number {
  return currentUnits - previousUnits;
}

/** Electricity bill = units consumed x the house's rate per unit. */
export function electricityBill(usage: number, ratePerUnit: number): number {
  return usage * ratePerUnit;
}

/**
 * Total payable for the month = rent + electricity + garbage + carried-over due
 * - amount already paid. This becomes next month's suggested `dueAmount`.
 */
export function totalPayable(
  rentAmount: number,
  electricity: number,
  garbageBill: number,
  dueAmount: number,
  paidAmount: number
): number {
  return rentAmount + electricity + garbageBill + dueAmount - paidAmount;
}

/** Derives usage/electricity bill/total payable for a room-month, given the house's rate/unit. */
export function computeRoomMonth(
  inputs: RoomMonthInputs,
  ratePerUnit: number
): RoomMonthComputed {
  const usage = unitUsage(inputs.currentUnits, inputs.previousUnits);
  const electricity = electricityBill(usage, ratePerUnit);
  return {
    unitUsage: usage,
    electricityBill: electricity,
    totalPayable: totalPayable(
      inputs.rentAmount,
      electricity,
      inputs.garbageBill,
      inputs.dueAmount,
      inputs.paidAmount
    ),
  };
}

export interface MonthSummary {
  totalRent: number;
  totalCollected: number;
  totalOutstandingDue: number;
  totalExpenses: number;
  net: number;
}

/** Aggregate a house's rooms + expenses for one month into summary totals. */
export function computeMonthSummary(
  roomMonths: RoomMonthInputs[],
  ratePerUnit: number,
  transactionAmounts: number[]
): MonthSummary {
  let totalRent = 0;
  let totalCollected = 0;
  let totalOutstandingDue = 0;

  for (const rm of roomMonths) {
    const computed = computeRoomMonth(rm, ratePerUnit);
    totalRent += rm.rentAmount;
    totalCollected += rm.paidAmount;
    totalOutstandingDue += computed.totalPayable;
  }

  const totalExpenses = transactionAmounts.reduce((sum, amt) => sum + amt, 0);

  return {
    totalRent,
    totalCollected,
    totalOutstandingDue,
    totalExpenses,
    net: totalCollected - totalExpenses,
  };
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 2,
  }).format(amount);
}

export const MONTH_NAMES = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];
