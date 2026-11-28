import type { EntryColor } from "./entry-colors";

export type Recurrence = "monthly" | "biweekly" | "weekly" | "one-time";
export type ItemStatus = "estimated" | "actual";
export type CashflowType = "income" | "expense";
export type AmountType = "set" | "variable";

export type ForecastItem = {
  id: string;
  source?: "recurring" | "transaction";
  name: string;
  backgroundColor?: EntryColor;
  type: CashflowType;
  amount: number;
  amountType?: AmountType;
  startDate: string;
  recurrence: Recurrence;
  dueDay?: number;
  status?: ItemStatus;
  skippedDates?: string[];
};

export type ForecastEntry = {
  id: string;
  itemId: string;
  source: "recurring" | "transaction";
  name: string;
  backgroundColor?: EntryColor;
  type: CashflowType;
  amount: number;
  date: string;
  status: ItemStatus;
  recurrence: Recurrence;
  balance: number;
};

const toDate = (value: string) => new Date(`${value}T12:00:00`);
const formatDate = (date: Date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

const daysInMonth = (year: number, monthIndex: number) => new Date(year, monthIndex + 1, 0).getDate();

function monthlyOccurrenceDate(year: number, monthIndex: number, dueDay: number) {
  const clampedDay = Math.min(dueDay, daysInMonth(year, monthIndex));
  return new Date(year, monthIndex, clampedDay, 12);
}

function firstOccurrenceDate(item: ForecastItem) {
  const initial = toDate(item.startDate);

  if (item.recurrence !== "monthly" || !item.dueDay) {
    return initial;
  }

  let current = monthlyOccurrenceDate(initial.getFullYear(), initial.getMonth(), item.dueDay);

  if (current < initial) {
    current = monthlyOccurrenceDate(initial.getFullYear(), initial.getMonth() + 1, item.dueDay);
  }

  return current;
}

export function resolveItemStatus(item: Pick<ForecastItem, "amountType" | "status">): ItemStatus {
  if (item.amountType === "set") {
    return "actual";
  }

  return item.status ?? "estimated";
}

export function buildForecast(
  items: ForecastItem[],
  fromDate: string,
  toDateString: string,
  startingBalance = 0,
): ForecastEntry[] {
  const start = toDate(fromDate);
  const end = toDate(toDateString);

  const generated: ForecastEntry[] = [];

  for (const item of items) {
    let current = firstOccurrenceDate(item);
    const status = resolveItemStatus(item);
    const skippedDates = new Set(item.skippedDates ?? []);

    while (current <= end) {
      const entryDate = formatDate(current);
      const id = `${item.id}-${entryDate}`;

      if (current >= start && !skippedDates.has(entryDate)) {
        generated.push({
          id,
          itemId: item.id,
          source: item.source ?? (item.recurrence === "one-time" ? "transaction" : "recurring"),
          name: item.name,
          backgroundColor: item.backgroundColor ?? "none",
          type: item.type,
          amount: item.amount,
          date: entryDate,
          status,
          recurrence: item.recurrence,
          balance: 0,
        });
      }

      if (item.recurrence === "weekly") {
        current.setDate(current.getDate() + 7);
      } else if (item.recurrence === "biweekly") {
        current.setDate(current.getDate() + 14);
      } else if (item.recurrence === "monthly") {
        current = monthlyOccurrenceDate(
          current.getFullYear(),
          current.getMonth() + 1,
          item.dueDay ?? current.getDate(),
        );
      } else {
        break;
      }
    }
  }

  generated.sort((a, b) => a.date.localeCompare(b.date) || a.name.localeCompare(b.name));

  let cumulative = startingBalance;
  return generated.map((entry) => {
    const amount = entry.type === "income" ? entry.amount : -entry.amount;
    cumulative += amount;
    return { ...entry, balance: cumulative };
  });
}

export function summarizeForecast(entries: ForecastEntry[], startingBalance = 0) {
  const closing = entries.at(-1)?.balance ?? startingBalance;
  const income = entries.filter((entry) => entry.type === "income").reduce((sum, entry) => sum + entry.amount, 0);
  const expense = entries.filter((entry) => entry.type === "expense").reduce((sum, entry) => sum + entry.amount, 0);

  return {
    income,
    expense,
    closing,
    net: income - expense,
  };
}
