import type { AmountType, CashflowType, ItemStatus, Recurrence } from "@/lib/forecast";

export const typeLabels: Record<CashflowType, string> = {
  expense: "Expense",
  income: "Income",
};

export const statusLabels: Record<ItemStatus, string> = {
  actual: "Actual",
  estimated: "Estimated",
};

export const recurrenceLabels: Record<Recurrence, string> = {
  monthly: "Monthly",
  biweekly: "Every other week",
  weekly: "Weekly",
  "one-time": "One-time",
};

export const amountTypeLabels: Record<AmountType, string> = {
  set: "Set",
  variable: "Variable",
};
