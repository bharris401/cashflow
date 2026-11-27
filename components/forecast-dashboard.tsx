"use client";

import { useCallback, useMemo, useState } from "react";
import { deleteForecastEntry, updateForecastEntry, updateStartingBalance } from "@/actions/recurring";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { buildForecast, summarizeForecast, type ForecastEntry, type ForecastItem } from "@/lib/forecast";
import { buildForecastDays, type ForecastDay } from "@/lib/forecast-days";
import { DateScrollRegion } from "@/components/date-scroll-region";
import { forecastBalanceAnchor, windowOpeningBalance } from "@/lib/forecast-window";
import { ForecastCalendar } from "@/components/forecast-calendar";
import {
  Table2,
  ArrowDownCircle,
  ArrowUpCircle,
  CalendarRange,
  ChevronLeft,
  ChevronRight,
  Edit3,
  PiggyBank,
  RotateCcw,
  Save,
  Trash2,
  X,
} from "lucide-react";

const formatCurrency = (value: number) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(value);

const formatDate = (date: Date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

const formatMonth = (date: Date) => new Intl.DateTimeFormat("en-US", { month: "short" }).format(date);

const recurrenceLabel: Record<ForecastEntry["recurrence"], string> = {
  monthly: "monthly",
  biweekly: "biweekly",
  weekly: "weekly",
  "one-time": "one-time",
};

export function ForecastDashboard({
  initialItems,
  startingBalance,
}: {
  initialItems: ForecastItem[];
  startingBalance: number;
}) {
  const [monthOffset, setMonthOffset] = useState(0);
  const [dayOffset, setDayOffset] = useState(0);
  const shiftDays = useCallback((days: number) => setDayOffset((current) => current + days), []);
  const [horizonMonths, setHorizonMonths] = useState(1);
  const [view, setView] = useState<"table" | "calendar">("table");
  const today = formatDate(new Date());

  const { forecast, forecastStart, forecastEnd, rangeLabel, summary, openingBalance, balanceDate } = useMemo(() => {
    const today = new Date();
    const anchor = new Date(`${forecastBalanceAnchor(initialItems, formatDate(new Date(today.getFullYear(), today.getMonth(), 1, 12)))}T12:00:00`);
    const start = view === "table"
      ? new Date(today.getFullYear(), today.getMonth(), today.getDate() - 4 + dayOffset, 12)
      : new Date(today.getFullYear(), today.getMonth() + monthOffset, 1, 12);
    const end = view === "table"
      ? new Date(start.getFullYear(), start.getMonth(), start.getDate() + horizonMonths * 30 - 1, 12)
      : new Date(today.getFullYear(), today.getMonth() + monthOffset + horizonMonths, 0, 12);
    const openingBalance = windowOpeningBalance(initialItems, formatDate(anchor), formatDate(start), startingBalance);
    const entries = buildForecast(initialItems, formatDate(start), formatDate(end), openingBalance);

    return {
      forecast: entries,
      forecastStart: start,
      forecastEnd: end,
      openingBalance,
      balanceDate: anchor,
      rangeLabel: view === "table" ? `${formatDate(start)} to ${formatDate(end)}` : horizonMonths === 1 ? `${formatMonth(start)} ${start.getFullYear()}` : `${formatMonth(start)} ${start.getFullYear()} - ${formatMonth(end)} ${end.getFullYear()}`,
      summary: summarizeForecast(entries, openingBalance),
    };
  }, [horizonMonths, initialItems, monthOffset, dayOffset, startingBalance, view]);

  const days = useMemo(() => buildForecastDays(forecast, formatDate(forecastStart), formatDate(forecastEnd), openingBalance), [forecast, forecastStart, forecastEnd, openingBalance]);

  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-3">
        {[
          { title: "Projected close", value: summary.closing, description: "At the end of the selected range", Icon: PiggyBank, color: "text-ui-accent" },
          { title: "Income", value: summary.income, description: "Forecasted inflow", Icon: ArrowUpCircle, color: "text-ui-income" },
          { title: "Expenses", value: summary.expense, description: "Forecasted outflow", Icon: ArrowDownCircle, color: "text-ui-expense" },
        ].map(({ title, value, description, Icon, color }) => (
          <div key={title} className="stats border border-base-300 bg-base-100 shadow-sm">
            <div className="stat min-w-0">
              <div className={`stat-figure ${color}`}><Icon className="h-6 w-6" /></div>
              <div className="stat-title">{title}</div>
              <div className="stat-value text-2xl tabular-nums">{formatCurrency(value)}</div>
              <div className="stat-desc whitespace-normal">{description}</div>
            </div>
          </div>
        ))}
      </div>

      <Card>
        <CardHeader>
          <div className="flex flex-col gap-4">
            <div>
              <CardTitle>Cashflow forecast</CardTitle>
              <CardDescription>
                {formatDate(forecastStart)} to {formatDate(forecastEnd)}
              </CardDescription>
            </div>
            <div className="flex flex-wrap items-center gap-3 border-t border-ui-divider pt-4">
              <div role="group" aria-label="Forecast view" className="join rounded-lg bg-ui-hover/50 p-1">
                <Button type="button" size="sm" className="join-item" variant={view === "table" ? "default" : "ghost"} aria-pressed={view === "table"} onClick={() => setView("table")}><Table2 className="h-4 w-4" />Table</Button>
                <Button type="button" size="sm" className="join-item" variant={view === "calendar" ? "default" : "ghost"} aria-pressed={view === "calendar"} onClick={() => setView("calendar")}><CalendarRange className="h-4 w-4" />Calendar</Button>
              </div>
              <div role="group" aria-label="Date navigation" className="join order-last flex w-full items-center rounded-lg border border-ui-border bg-ui-input sm:order-none sm:w-auto">
              <Button
                variant="ghost"
                size="icon"
                className="join-item shrink-0"
                type="button"
                title={view === "table" ? "Previous day" : "Previous month"}
                aria-label={view === "table" ? "Previous day" : "Previous month"}
                onClick={() => view === "table" ? shiftDays(-1) : setMonthOffset((current) => current - 1)}
              >
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <span className="join-item flex min-w-0 flex-1 items-center justify-center gap-2 px-2 text-xs font-medium tabular-nums sm:text-sm">
                <CalendarRange className="h-4 w-4" />
                {rangeLabel}
              </span>
              <Button
                variant="ghost"
                size="icon"
                className="join-item shrink-0"
                type="button"
                title={view === "table" ? "Next day" : "Next month"}
                aria-label={view === "table" ? "Next day" : "Next month"}
                onClick={() => view === "table" ? shiftDays(1) : setMonthOffset((current) => current + 1)}
              >
                <ChevronRight className="h-4 w-4" />
              </Button>
              </div>
              <select
                value={horizonMonths}
                onChange={(event) => setHorizonMonths(Number(event.target.value))}
                className="h-9 rounded-md border border-ui-border bg-ui-input px-2 text-sm text-ui-text outline-none"
                aria-label={view === "table" ? "Days visible" : "Months visible"}
              >
                <option value={1}>{view === "table" ? "30 days" : "1 month"}</option>
                <option value={2}>{view === "table" ? "60 days" : "2 months"}</option>
                <option value={3}>{view === "table" ? "90 days" : "3 months"}</option>
                <option value={6}>{view === "table" ? "180 days" : "6 months"}</option>
                <option value={12}>{view === "table" ? "360 days" : "12 months"}</option>
              </select>
              <Button
                variant="outline"
                size="sm"
                type="button"
                title="Return to today's default range"
                onClick={() => { setMonthOffset(0); setDayOffset(0); setHorizonMonths(1); }}
              >
                <RotateCcw className="h-4 w-4" />
                Today
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {view === "table" && <p className="mb-3 text-sm text-ui-muted">Scroll over the table to move one day at a time. Scroll down for later dates, up for earlier dates. You can also focus the table and use the Up / Down keys.</p>}
          <form id="starting-balance-form" action={updateStartingBalance} />
          {forecast.map((entry) => (
            <form key={`update-form-${entry.id}`} id={`update-${entry.id}`} action={updateForecastEntry} />
          ))}
          {forecast.map((entry) => (
            <form key={`delete-form-${entry.id}`} id={`delete-${entry.id}`} action={deleteForecastEntry} />
          ))}

          {view === "table" && <div className="mb-3 overflow-x-auto rounded-md border border-ui-divider">
            <table className="table table-sm"><tbody><StartingBalanceRow forecastStart={forecastStart} startingBalance={startingBalance} openingBalance={openingBalance} balanceDate={balanceDate} /></tbody></table>
          </div>}
          {view === "calendar" ? <ForecastCalendar days={days} today={today} /> : <DateScrollRegion onShift={shiftDays}>
            <table className="table table-sm min-w-[980px]">
              <thead className="bg-ui-input text-xs uppercase tracking-wide text-ui-muted">
                <tr>
                  <th className="border-b border-ui-divider px-3 py-3 font-medium">Date</th>
                  <th className="border-b border-ui-divider px-3 py-3 font-medium">Line item</th>
                  <th className="border-b border-ui-divider px-3 py-3 font-medium">Type</th>
                  <th className="border-b border-ui-divider px-3 py-3 font-medium">Status</th>
                  <th className="border-b border-ui-divider px-3 py-3 font-medium">Frequency</th>
                  <th className="border-b border-ui-divider px-3 py-3 text-right font-medium">Amount</th>
                  <th className="border-b border-ui-divider px-3 py-3 text-right font-medium">Balance</th>
                  <th className="border-b border-ui-divider px-3 py-3 text-right font-medium">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-ui-divider bg-ui-surface/40">
                {days.map((day) => <DailyLedgerRow key={day.date} day={day} today={today} />)}
              </tbody>
            </table>
          </DateScrollRegion>}
        </CardContent>
      </Card>
    </div>
  );
}

function DailyLedgerRow({ day, today }: { day: ForecastDay; today: string }) {
  const [expanded, setExpanded] = useState(false);
  if (day.entries.length === 1) return <LedgerRow entry={day.entries[0]} past={day.date < today} />;
  const net = day.entries.reduce((sum, entry) => sum + (entry.type === "income" ? entry.amount : -entry.amount), 0);
  return <>
    <tr className={`${day.date < today ? "opacity-50" : !day.entries.length ? "opacity-70" : ""} ${day.date === today ? "bg-sky-500/10" : "bg-ui-input/30"}`}>
      <td className="whitespace-nowrap px-3 py-3">{day.date}{day.date === today && <span className="badge badge-primary badge-soft badge-xs ml-2">Today</span>}</td>
      <td colSpan={4} className="px-3 py-3 text-ui-muted">{day.entries.length ? <span>{day.entries.length} transactions <span className="ml-2 text-xs">{day.entries.map((entry) => entry.name).join(", ")}</span></span> : "No transactions"}</td>
      <td className={`px-3 py-3 text-right ${net > 0 ? "text-ui-income" : net < 0 ? "text-ui-expense" : "text-ui-muted"}`}>{day.entries.length ? `${net > 0 ? "+" : ""}${formatCurrency(net)}` : "?"}</td>
      <td className="px-3 py-3 text-right font-semibold text-ui-accent">{formatCurrency(day.balance)}</td>
      <td className="px-3 py-3 text-right">{day.entries.length > 0 && <Button type="button" size="sm" variant="secondary" aria-expanded={expanded} aria-label={`${expanded ? "Hide" : "Show"} transactions for ${day.date}`} onClick={() => setExpanded(!expanded)}>{expanded ? "Hide" : "Details"}</Button>}</td>
    </tr>
    {expanded && day.entries.map((entry) => <LedgerRow key={entry.id} entry={entry} past={day.date < today} />)}
  </>;
}

function StartingBalanceRow({
  forecastStart,
  startingBalance,
  openingBalance,
  balanceDate,
}: {
  forecastStart: Date;
  startingBalance: number;
  openingBalance: number;
  balanceDate: Date;
}) {
  const [editing, setEditing] = useState(false);

  return (
    <tr className="bg-sky-500/5 align-middle">
      <td className="whitespace-nowrap px-3 py-3 text-ui-secondary">{formatDate(forecastStart)}</td>
      <td className="px-3 py-3 font-medium text-ui-text">Opening balance{editing && <p className="mt-1 text-xs font-normal text-ui-muted">Edit saved starting balance for {formatDate(balanceDate)}. This window is calculated from it.</p>}</td>
      <td className="px-3 py-3 text-ui-muted">balance</td>
      <td className="px-3 py-3 text-ui-muted">actual</td>
      <td className="px-3 py-3 text-ui-muted">opening</td>
      <td className="px-3 py-3 text-right text-ui-subtle">-</td>
      <td className="px-3 py-3 text-right">
        {editing ? (
          <input
            name="currentBalance"
            form="starting-balance-form"
            type="number"
            step="0.01"
            defaultValue={startingBalance}
            aria-label={`Starting balance for ${formatDate(balanceDate)}`}
            className="input input-sm w-32 text-right font-semibold"
          />
        ) : (
          <span className="font-semibold text-ui-accent">{formatCurrency(openingBalance)}</span>
        )}
      </td>
      <td className="px-3 py-3">
        <div className="flex justify-end gap-2">
          {editing ? (
            <>
              <Button form="starting-balance-form" variant="secondary" size="sm" type="submit" title="Save balance">
                <Save className="h-4 w-4" />
              </Button>
              <Button variant="ghost" size="sm" type="button" title="Cancel" onClick={() => setEditing(false)}>
                <X className="h-4 w-4" />
              </Button>
            </>
          ) : (
            <Button variant="secondary" size="sm" type="button" title="Edit balance" onClick={() => setEditing(true)}>
              <Edit3 className="h-4 w-4" />
            </Button>
          )}
        </div>
      </td>
    </tr>
  );
}

function LedgerRow({ entry, past }: { entry: ForecastEntry; past: boolean }) {
  const [editing, setEditing] = useState(false);
  const updateFormId = `update-${entry.id}`;
  const deleteFormId = `delete-${entry.id}`;
  const amountClass = entry.type === "income" ? "text-ui-income" : "text-ui-expense";

  return (
    <tr className={`align-middle transition hover:bg-ui-hover/45 ${past && !editing ? "opacity-50" : ""} ${entry.date === formatDate(new Date()) ? "bg-sky-500/10" : ""}`}>
      <td className="whitespace-nowrap px-3 py-3">
        <input form={updateFormId} type="hidden" name="source" value={entry.source} />
        <input form={updateFormId} type="hidden" name="id" value={entry.itemId} />
        <input form={updateFormId} type="hidden" name="originalDate" value={entry.date} />
        <input form={deleteFormId} type="hidden" name="source" value={entry.source} />
        <input form={deleteFormId} type="hidden" name="id" value={entry.itemId} />
        <input form={deleteFormId} type="hidden" name="date" value={entry.date} />
        {editing ? (
          <input
            form={updateFormId}
            name="date"
            type="date"
            defaultValue={entry.date}
            className="input input-sm w-36"
          />
        ) : (
          <span className="text-ui-secondary">{entry.date}{entry.date === formatDate(new Date()) && <span className="badge badge-primary badge-soft badge-xs ml-2">Today</span>}</span>
        )}
      </td>
      <td className="px-3 py-3">
        {editing ? (
          <input
            form={updateFormId}
            name="name"
            defaultValue={entry.name}
            className="input input-sm w-full min-w-44 font-medium"
          />
        ) : (
          <span className="font-medium text-ui-text">{entry.name}</span>
        )}
      </td>
      <td className="px-3 py-3">
        {editing ? (
          <select
            form={updateFormId}
            name="type"
            defaultValue={entry.type}
            className="select select-sm w-28"
          >
            <option value="expense">Expense</option>
            <option value="income">Income</option>
          </select>
        ) : (
          <span className={`badge badge-soft badge-sm ${entry.type === "income" ? "badge-success" : "badge-warning"}`}>{entry.type}</span>
        )}
      </td>
      <td className="px-3 py-3">
        <span
          className={`badge badge-soft badge-sm uppercase ${
            entry.status === "actual" ? "badge-success" : "badge-info"
          }`}
        >
          {entry.status}
        </span>
      </td>
      <td className="px-3 py-3 text-ui-muted">{recurrenceLabel[entry.recurrence]}</td>
      <td className="px-3 py-3 text-right">
        {editing ? (
          <input
            form={updateFormId}
            name="amount"
            type="number"
            min="0"
            step="0.01"
            defaultValue={entry.amount}
            className={`input input-sm w-28 text-right ${amountClass}`}
          />
        ) : (
          <span className={amountClass}>
            {entry.type === "income" ? "+" : "-"}
            {formatCurrency(entry.amount)}
          </span>
        )}
      </td>
      <td className="px-3 py-3 text-right font-semibold text-ui-accent">{formatCurrency(entry.balance)}</td>
      <td className="px-3 py-3">
        <div className="flex justify-end gap-2">
          {editing ? (
            <>
              <Button form={updateFormId} variant="secondary" size="sm" type="submit" title="Save row">
                <Save className="h-4 w-4" />
              </Button>
              <Button variant="ghost" size="sm" type="button" title="Cancel" onClick={() => setEditing(false)}>
                <X className="h-4 w-4" />
              </Button>
            </>
          ) : (
            <Button variant="secondary" size="sm" type="button" title="Edit row" onClick={() => setEditing(true)}>
              <Edit3 className="h-4 w-4" />
            </Button>
          )}
          <Button form={deleteFormId} variant="outline" size="sm" type="submit" title="Delete row">
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      </td>
    </tr>
  );
}
