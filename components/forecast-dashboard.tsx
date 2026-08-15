"use client";

import { useMemo, useState } from "react";
import { deleteForecastEntry, updateForecastEntry, updateStartingBalance } from "@/actions/recurring";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { buildForecast, summarizeForecast, type ForecastEntry, type ForecastItem } from "@/lib/forecast";
import {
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
  const [horizonMonths, setHorizonMonths] = useState(2);

  const { forecast, forecastStart, forecastEnd, rangeLabel, summary } = useMemo(() => {
    const today = new Date();
    const start = new Date(today.getFullYear(), today.getMonth() + monthOffset, 1, 12);
    const end = new Date(today.getFullYear(), today.getMonth() + monthOffset + horizonMonths, 0, 12);
    const entries = buildForecast(initialItems, formatDate(start), formatDate(end), startingBalance);

    return {
      forecast: entries,
      forecastStart: start,
      forecastEnd: end,
      rangeLabel: `${formatMonth(start)} - ${formatMonth(end)}`,
      summary: summarizeForecast(entries, startingBalance),
    };
  }, [horizonMonths, initialItems, monthOffset, startingBalance]);

  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-slate-300">Projected close</CardTitle>
            <PiggyBank className="h-4 w-4 text-sky-400" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(summary.closing)}</div>
            <p className="text-xs text-slate-400">After all listed rows</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-slate-300">Income</CardTitle>
            <ArrowUpCircle className="h-4 w-4 text-emerald-400" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(summary.income)}</div>
            <p className="text-xs text-slate-400">Forecasted inflow</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-slate-300">Expenses</CardTitle>
            <ArrowDownCircle className="h-4 w-4 text-orange-400" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(summary.expense)}</div>
            <p className="text-xs text-slate-400">Forecasted outflow</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
            <div>
              <CardTitle>Cashflow ledger</CardTitle>
              <CardDescription>
                {formatDate(forecastStart)} to {formatDate(forecastEnd)}
              </CardDescription>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Button
                variant="secondary"
                size="sm"
                type="button"
                title="Previous month"
                aria-label="Previous month"
                onClick={() => setMonthOffset((current) => current - 1)}
              >
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <Button variant="secondary" size="sm" className="gap-2" type="button">
                <CalendarRange className="h-4 w-4" />
                {rangeLabel}
              </Button>
              <Button
                variant="secondary"
                size="sm"
                type="button"
                title="Next month"
                aria-label="Next month"
                onClick={() => setMonthOffset((current) => current + 1)}
              >
                <ChevronRight className="h-4 w-4" />
              </Button>
              <select
                value={horizonMonths}
                onChange={(event) => setHorizonMonths(Number(event.target.value))}
                className="h-9 rounded-md border border-slate-700 bg-slate-950 px-2 text-sm text-slate-100 outline-none"
                aria-label="Months visible"
              >
                <option value={2}>2 months</option>
                <option value={3}>3 months</option>
                <option value={6}>6 months</option>
                <option value={12}>12 months</option>
              </select>
              <Button
                variant="ghost"
                size="sm"
                type="button"
                title="Current month"
                aria-label="Current month"
                onClick={() => setMonthOffset(0)}
              >
                <RotateCcw className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <form id="starting-balance-form" action={updateStartingBalance} />
          {forecast.map((entry) => (
            <form key={`update-form-${entry.id}`} id={`update-${entry.id}`} action={updateForecastEntry} />
          ))}
          {forecast.map((entry) => (
            <form key={`delete-form-${entry.id}`} id={`delete-${entry.id}`} action={deleteForecastEntry} />
          ))}

          <div className="overflow-x-auto rounded-md border border-slate-800">
            <table className="min-w-[980px] w-full border-collapse text-left text-sm">
              <thead className="bg-slate-950 text-xs uppercase tracking-wide text-slate-400">
                <tr>
                  <th className="border-b border-slate-800 px-3 py-3 font-medium">Date</th>
                  <th className="border-b border-slate-800 px-3 py-3 font-medium">Line item</th>
                  <th className="border-b border-slate-800 px-3 py-3 font-medium">Type</th>
                  <th className="border-b border-slate-800 px-3 py-3 font-medium">Status</th>
                  <th className="border-b border-slate-800 px-3 py-3 font-medium">Frequency</th>
                  <th className="border-b border-slate-800 px-3 py-3 text-right font-medium">Amount</th>
                  <th className="border-b border-slate-800 px-3 py-3 text-right font-medium">Balance</th>
                  <th className="border-b border-slate-800 px-3 py-3 text-right font-medium">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800 bg-slate-900/40">
                <StartingBalanceRow forecastStart={forecastStart} startingBalance={startingBalance} />
                {forecast.map((entry) => (
                  <LedgerRow key={entry.id} entry={entry} />
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function StartingBalanceRow({
  forecastStart,
  startingBalance,
}: {
  forecastStart: Date;
  startingBalance: number;
}) {
  const [editing, setEditing] = useState(false);

  return (
    <tr className="bg-sky-500/5 align-middle">
      <td className="whitespace-nowrap px-3 py-3 text-slate-300">{formatDate(forecastStart)}</td>
      <td className="px-3 py-3 font-medium text-slate-100">Starting balance</td>
      <td className="px-3 py-3 text-slate-400">balance</td>
      <td className="px-3 py-3 text-slate-400">actual</td>
      <td className="px-3 py-3 text-slate-400">opening</td>
      <td className="px-3 py-3 text-right text-slate-500">-</td>
      <td className="px-3 py-3 text-right">
        {editing ? (
          <input
            name="currentBalance"
            form="starting-balance-form"
            type="number"
            step="0.01"
            defaultValue={startingBalance}
            className="w-32 rounded-md border border-slate-700 bg-slate-950 px-2 py-1.5 text-right font-semibold text-sky-300 outline-none"
          />
        ) : (
          <span className="font-semibold text-sky-300">{formatCurrency(startingBalance)}</span>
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

function LedgerRow({ entry }: { entry: ForecastEntry }) {
  const [editing, setEditing] = useState(false);
  const updateFormId = `update-${entry.id}`;
  const deleteFormId = `delete-${entry.id}`;
  const amountClass = entry.type === "income" ? "text-emerald-300" : "text-orange-300";

  return (
    <tr className="align-middle transition hover:bg-slate-800/45">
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
            className="w-36 rounded-md border border-slate-700 bg-slate-950 px-2 py-1.5 text-slate-100 outline-none"
          />
        ) : (
          <span className="text-slate-300">{entry.date}</span>
        )}
      </td>
      <td className="px-3 py-3">
        {editing ? (
          <input
            form={updateFormId}
            name="name"
            defaultValue={entry.name}
            className="w-full min-w-44 rounded-md border border-slate-700 bg-slate-950 px-2 py-1.5 font-medium text-slate-100 outline-none"
          />
        ) : (
          <span className="font-medium text-slate-100">{entry.name}</span>
        )}
      </td>
      <td className="px-3 py-3">
        {editing ? (
          <select
            form={updateFormId}
            name="type"
            defaultValue={entry.type}
            className="w-28 rounded-md border border-slate-700 bg-slate-950 px-2 py-1.5 text-slate-100 outline-none"
          >
            <option value="expense">Expense</option>
            <option value="income">Income</option>
          </select>
        ) : (
          <span className={amountClass}>{entry.type}</span>
        )}
      </td>
      <td className="px-3 py-3">
        <span
          className={`inline-flex rounded-full px-2 py-1 text-[10px] font-semibold uppercase tracking-wide ${
            entry.status === "actual" ? "bg-emerald-500/15 text-emerald-300" : "bg-sky-500/15 text-sky-300"
          }`}
        >
          {entry.status}
        </span>
      </td>
      <td className="px-3 py-3 text-slate-400">{recurrenceLabel[entry.recurrence]}</td>
      <td className="px-3 py-3 text-right">
        {editing ? (
          <input
            form={updateFormId}
            name="amount"
            type="number"
            min="0"
            step="0.01"
            defaultValue={entry.amount}
            className={`w-28 rounded-md border border-slate-700 bg-slate-950 px-2 py-1.5 text-right outline-none ${amountClass}`}
          />
        ) : (
          <span className={amountClass}>
            {entry.type === "income" ? "+" : "-"}
            {formatCurrency(entry.amount)}
          </span>
        )}
      </td>
      <td className="px-3 py-3 text-right font-semibold text-sky-300">{formatCurrency(entry.balance)}</td>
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
