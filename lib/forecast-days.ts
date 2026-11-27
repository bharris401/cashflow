import type { ForecastEntry } from "./forecast";

export type ForecastDay = { date: string; entries: ForecastEntry[]; balance: number };

export function buildForecastDays(entries: ForecastEntry[], from: string, to: string, startingBalance: number): ForecastDay[] {
  const byDate = new Map<string, ForecastEntry[]>();
  for (const entry of entries) {
    const group = byDate.get(entry.date) ?? [];
    group.push(entry);
    byDate.set(entry.date, group);
  }
  const days: ForecastDay[] = [];
  let balance = startingBalance;
  const current = new Date(`${from}T12:00:00`);
  const end = new Date(`${to}T12:00:00`);
  while (current <= end) {
    const date = `${current.getFullYear()}-${String(current.getMonth() + 1).padStart(2, "0")}-${String(current.getDate()).padStart(2, "0")}`;
    const dailyEntries = byDate.get(date) ?? [];
    balance = dailyEntries.at(-1)?.balance ?? balance;
    days.push({ date, entries: dailyEntries, balance });
    current.setDate(current.getDate() + 1);
  }
  return days;
}
