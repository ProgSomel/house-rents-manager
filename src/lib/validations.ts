import { z } from "zod";

export const registerSchema = z
  .object({
    name: z.string().trim().min(1, "Name is required").max(100),
    email: z.string().trim().email("Enter a valid email address"),
    password: z.string().min(8, "Password must be at least 8 characters").max(72),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });
export type RegisterInput = z.infer<typeof registerSchema>;

export const loginSchema = z.object({
  email: z.string().trim().email("Enter a valid email address"),
  password: z.string().min(1, "Password is required"),
});
export type LoginInput = z.infer<typeof loginSchema>;

// Numeric fields below use plain z.number() (paired with react-hook-form's
// `valueAsNumber` on the corresponding inputs) rather than z.coerce.number(),
// so the form's input type and the validated output type are identical and
// useForm<T> doesn't need separate input/output generics.

export const houseSchema = z.object({
  name: z.string().trim().min(1, "House name is required").max(150),
  address: z.string().trim().min(1, "Address is required").max(300),
  electricityRatePerUnit: z.number().min(0, "Rate cannot be negative"),
});
export type HouseInput = z.infer<typeof houseSchema>;

export const roomSchema = z.object({
  name: z.string().trim().min(1, "Room name is required").max(100),
  baseRent: z.number().min(0, "Rent cannot be negative"),
});
export type RoomInput = z.infer<typeof roomSchema>;

export const roomMonthSchema = z.object({
  year: z.number().int().min(2000).max(2100),
  month: z.number().int().min(1).max(12),
  rentAmount: z.number().min(0),
  previousUnits: z.number().min(0),
  currentUnits: z.number().min(0),
  garbageBill: z.number().min(0),
  dueAmount: z.number(),
  paidAmount: z.number().min(0),
});
export type RoomMonthFormInput = z.infer<typeof roomMonthSchema>;

export const expenseSchema = z.object({
  name: z.string().trim().min(1, "Expense name is required").max(150),
  note: z.string().trim().max(500).optional().or(z.literal("")),
});
export type ExpenseInput = z.infer<typeof expenseSchema>;

export const transactionSchema = z.object({
  amount: z.number().positive("Amount must be greater than 0"),
  note: z.string().trim().max(500).optional().or(z.literal("")),
  date: z.coerce.date().optional(),
});
export type TransactionInput = z.infer<typeof transactionSchema>;
