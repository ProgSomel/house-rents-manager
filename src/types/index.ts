import type { House, Room, RoomMonth, HouseMonth, Expense, Transaction } from "@prisma/client";

export type { House, Room, RoomMonth, HouseMonth, Expense, Transaction };

export type HouseWithCount = House & { _count: { rooms: number } };
export type HouseWithRooms = House & { rooms: Room[] };
export type RoomWithHouse = Room & { house: House };

export type ExpenseWithTransactions = Expense & { transactions: Transaction[] };
export type HouseMonthWithExpenses = HouseMonth & { expenses: ExpenseWithTransactions[] };

export interface MonthSummaryResponse {
  totalRent: number;
  totalCollected: number;
  totalOutstandingDue: number;
  totalExpenses: number;
  net: number;
  roomsRecorded: number;
  totalRooms: number;
}

export interface RoomMonthDefaults {
  rentAmount: number;
  previousUnits: number;
  dueAmount: number;
}
