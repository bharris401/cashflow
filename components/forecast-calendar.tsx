import { statusLabels } from "@/lib/forecast-labels";
import type { ForecastDay } from "@/lib/forecast-days";

const currency = (value: number) => new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(value);
const weekdays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export function ForecastCalendar({ days, today }: { days: ForecastDay[]; today: string }) {
  const months = new Map<string, ForecastDay[]>();
  for (const day of days) {
    const key = day.date.slice(0, 7);
    const group = months.get(key) ?? [];
    group.push(day);
    months.set(key, group);
  }

  return <div className="space-y-6">
    <p className="text-sm text-ui-muted">Each day shows its closing balance. Switch to Table to edit entries.</p>
    {Array.from(months, ([month, monthDays]) => {
      const first = new Date(`${month}-01T12:00:00`);
      const leading = first.getDay();
      const trailing = (7 - (leading + monthDays.length) % 7) % 7;
      return <section key={month} aria-label={first.toLocaleDateString("en-US", { month: "long", year: "numeric" })}>
        <h3 className="mb-3 text-lg font-semibold">{first.toLocaleDateString("en-US", { month: "long", year: "numeric" })}</h3>
        <div className="overflow-x-auto rounded-lg border border-ui-divider">
          <div className="grid min-w-[700px] grid-cols-7 gap-px bg-ui-hover">
            {weekdays.map((day) => <div key={day} className="bg-ui-input p-2 text-center text-xs font-medium text-ui-muted">{day}</div>)}
            {Array.from({ length: leading }, (_, index) => <div key={`leading-${index}`} aria-hidden="true" className="bg-ui-input/80" />)}
            {monthDays.map((day) => <div key={day.date} aria-current={day.date === today ? "date" : undefined} className={`flex min-h-36 min-w-0 flex-col gap-2 bg-ui-surface p-2 sm:p-3 ${day.date === today ? "relative ring-1 ring-inset ring-sky-400" : ""}`}>
              <div className={day.date < today || !day.entries.length ? "flex flex-1 flex-col gap-2 opacity-70" : "flex flex-1 flex-col gap-2"}>
                <div className="flex items-center justify-between text-sm font-semibold"><span>{Number(day.date.slice(8))}</span>{day.date === today && <span className="badge badge-primary badge-soft badge-xs">Today</span>}</div>
                <ul className="space-y-2 text-xs">
                  {day.entries.map((entry) => <li key={entry.id} data-entry-color={entry.backgroundColor} className="card card-border bg-base-200 p-1.5">
                    <div className="break-words font-medium text-ui-text">{entry.name}</div>
                    <div className={entry.type === "income" ? "text-ui-income" : "text-ui-expense"}>{entry.type === "income" ? "+" : "−"}{currency(entry.amount)}</div>
                    <div className={`badge badge-soft badge-xs mt-1 ${entry.status === "actual" ? "badge-success" : "badge-info"}`}>{statusLabels[entry.status]}</div>
                  </li>)}
                </ul>
                {!day.entries.length && <p className="text-xs text-ui-muted">No transactions</p>}
                <div className="mt-auto border-t border-ui-border pt-2"><p className="text-[10px] text-ui-muted">Closing balance</p><p className="break-all text-xs font-semibold text-ui-accent">{currency(day.balance)}</p></div>
              </div>
            </div>)}
            {Array.from({ length: trailing }, (_, index) => <div key={`trailing-${index}`} aria-hidden="true" className="bg-ui-input/80" />)}
          </div>
        </div>
      </section>;
    })}
  </div>;
}
