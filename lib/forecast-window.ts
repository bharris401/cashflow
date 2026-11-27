import { buildForecast, type ForecastItem } from "./forecast";

// The saved balance belongs to a fixed date, even as the visible window moves.
export function windowOpeningBalance(items: ForecastItem[], anchor: string, start: string, balance: number) {
  if (start === anchor) return balance;
  const earlier = start < anchor ? start : anchor;
  const later = start < anchor ? anchor : start;
  const entries = buildForecast(items, earlier, later, 0).filter((entry) => entry.date < later);
  const net = entries.reduce((sum, entry) => sum + (entry.type === "income" ? entry.amount : -entry.amount), 0);
  return balance + (start < anchor ? -net : net);
}
