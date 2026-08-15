export type SeedRecurringItem = {
  id: string;
  name: string;
  type: "income" | "expense";
  amount: number;
  amountType: "set" | "variable";
  recurrence: "monthly" | "biweekly" | "weekly" | "one-time";
  dueDay?: number;
  startDate: string;
  status: "estimated" | "actual";
};

export type SeedTransaction = {
  id: string;
  name: string;
  type: "income" | "expense";
  amount: number;
  date: string;
};

export function buildDefaultSeedData() {
  const today = new Date();
  const clamp = (date: Date) => new Date(date.getFullYear(), date.getMonth(), date.getDate());

  const currentMonth = new Date(today.getFullYear(), today.getMonth(), 1);
  const previousMonth = new Date(today.getFullYear(), today.getMonth() - 1, 1);

  const recurringItems: SeedRecurringItem[] = [
    {
      id: "rent",
      name: "Rent",
      type: "expense",
      amount: 1850,
      amountType: "set",
      recurrence: "monthly",
      dueDay: 1,
      startDate: formatDate(new Date(currentMonth.getFullYear(), currentMonth.getMonth(), 1)),
      status: "actual",
    },
    {
      id: "paycheck",
      name: "Paycheck",
      type: "income",
      amount: 5200,
      amountType: "set",
      recurrence: "monthly",
      dueDay: 15,
      startDate: formatDate(new Date(currentMonth.getFullYear(), currentMonth.getMonth(), 15)),
      status: "actual",
    },
    {
      id: "groceries",
      name: "Groceries",
      type: "expense",
      amount: 520,
      amountType: "variable",
      recurrence: "weekly",
      dueDay: 4,
      startDate: formatDate(new Date(currentMonth.getFullYear(), currentMonth.getMonth(), 4)),
      status: "estimated",
    },
    {
      id: "utilities",
      name: "Utilities",
      type: "expense",
      amount: 310,
      amountType: "variable",
      recurrence: "monthly",
      dueDay: 12,
      startDate: formatDate(new Date(currentMonth.getFullYear(), currentMonth.getMonth(), 12)),
      status: "estimated",
    },
  ];

  const transactions: SeedTransaction[] = [
    { id: "txn-previous-1", name: "Paycheck", type: "income", amount: 5200, date: formatDate(new Date(previousMonth.getFullYear(), previousMonth.getMonth(), 15)) },
    { id: "txn-previous-2", name: "Rent", type: "expense", amount: 1850, date: formatDate(new Date(previousMonth.getFullYear(), previousMonth.getMonth(), 1)) },
    { id: "txn-previous-3", name: "Groceries", type: "expense", amount: 462, date: formatDate(new Date(previousMonth.getFullYear(), previousMonth.getMonth(), 12)) },
    { id: "txn-previous-4", name: "Car payment", type: "expense", amount: 410, date: formatDate(new Date(previousMonth.getFullYear(), previousMonth.getMonth(), 9)) },
    { id: "txn-current-1", name: "Paycheck", type: "income", amount: 5200, date: formatDate(new Date(currentMonth.getFullYear(), currentMonth.getMonth(), 15)) },
    { id: "txn-current-2", name: "Rent", type: "expense", amount: 1850, date: formatDate(new Date(currentMonth.getFullYear(), currentMonth.getMonth(), 1)) },
    { id: "txn-current-3", name: "Utilities", type: "expense", amount: 295, date: formatDate(new Date(currentMonth.getFullYear(), currentMonth.getMonth(), 11)) },
    { id: "txn-current-4", name: "Groceries", type: "expense", amount: 510, date: formatDate(new Date(currentMonth.getFullYear(), currentMonth.getMonth(), 18)) },
  ];

  return {
    recurringItems,
    transactions: transactions
      .map((transaction) => ({ ...transaction, date: clamp(new Date(`${transaction.date}T12:00:00`)).toISOString().slice(0, 10) }))
      .sort((a, b) => a.date.localeCompare(b.date)),
  };
}

function formatDate(date: Date) {
  return date.toISOString().slice(0, 10);
}
