"use client";

import { useState } from "react";
import { CalendarPlus } from "lucide-react";

import { createEntry, type EntryFormMode } from "@/actions/recurring";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { AmountType, ForecastItem, Recurrence } from "@/lib/forecast";

type EntryFormState = {
  mode: EntryFormMode;
  name: string;
  type: ForecastItem["type"];
  amount: number;
  amountType: AmountType;
  date: string;
  startDate: string;
  recurrence: Recurrence;
  dueDay: number | undefined;
  status: ForecastItem["status"];
};

const today = new Date().toISOString().slice(0, 10);

const defaultItem: EntryFormState = {
  mode: "entry",
  name: "",
  type: "expense",
  amount: 0,
  amountType: "set",
  date: today,
  startDate: today,
  recurrence: "monthly",
  dueDay: 1,
  status: "actual",
};

export function RecurringForm({ onClose }: { onClose?: () => void }) {
  const [form, setForm] = useState<EntryFormState>(defaultItem);

  const submit = async () => {
    if (!form.name.trim()) return;

    try {
      await createEntry({
        mode: form.mode,
        name: form.name,
        type: form.type,
        amount: Number(form.amount) || 0,
        amountType: form.amountType,
        date: form.date,
        startDate: form.startDate,
        recurrence: form.recurrence,
        dueDay: form.mode === "recurring" ? form.dueDay : undefined,
        status: form.mode === "recurring" ? (form.amountType === "set" ? "actual" : "estimated") : "actual",
      });

      setForm(defaultItem);
      onClose?.();
    } catch (error) {
      console.error("Form submission error:", error);
    }
  };

  const isRecurring = form.mode === "recurring";

  return (
    <Card className="border-0 bg-transparent shadow-none">
      <CardHeader>
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <CardTitle id="entry-dialog-title" className="flex items-center gap-2 text-lg">
            <CalendarPlus className="h-4 w-4 text-ui-accent" />
            Add entry
          </CardTitle>

          <div className="join">
            {(["recurring", "entry"] as EntryFormMode[]).map((mode) => (
              <button
                key={mode}
                type="button"
                onClick={() => setForm((current) => ({ ...current, mode }))}
                aria-pressed={form.mode === mode}
                className={`btn btn-sm join-item ${
                  form.mode === mode
                    ? "btn-primary"
                    : "btn-ghost"
                }`}
              >
                {mode === "recurring" ? "Recurring" : "One-time"}
              </button>
            ))}
          </div>
        </div>
      </CardHeader>
      <CardContent className="grid gap-4 md:grid-cols-2 xl:grid-cols-5">
        <fieldset className="fieldset md:col-span-2 xl:col-span-2">
          <legend className="fieldset-legend">Name</legend>
          <label className="block"><span className="sr-only">Name</span>
          <input
            value={form.name}
            onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))}
            className="input input-sm w-full"
            placeholder={isRecurring ? "Rent" : "Groceries"}
          />
        </label></fieldset>

        <fieldset className="fieldset">
          <legend className="fieldset-legend">Type</legend>
          <label className="block"><span className="sr-only">Type</span>
          <select
            value={form.type}
            onChange={(event) => setForm((current) => ({ ...current, type: event.target.value as ForecastItem["type"] }))}
            className="select select-sm w-full"
          >
            <option value="expense">Expense</option>
            <option value="income">Income</option>
          </select>
        </label></fieldset>

        <fieldset className="fieldset">
          <legend className="fieldset-legend">Amount</legend>
          <label className="block"><span className="sr-only">Amount</span>
          <input
            type="number"
            min="0"
            step="0.01"
            value={form.amount}
            onChange={(event) => setForm((current) => ({ ...current, amount: Number(event.target.value) }))}
            className="input input-sm w-full"
          />
        </label></fieldset>

        {isRecurring ? (
          <>
            <fieldset className="fieldset">
          <legend className="fieldset-legend">Amount type</legend>
          <label className="block"><span className="sr-only">Amount type</span>
              <select
                value={form.amountType}
                onChange={(event) => {
                  const nextType = event.target.value as AmountType;
                  setForm((current) => ({
                    ...current,
                    amountType: nextType,
                    status: nextType === "set" ? "actual" : "estimated",
                  }));
                }}
                className="select select-sm w-full"
              >
                <option value="set">Set</option>
                <option value="variable">Variable</option>
              </select>
            </label></fieldset>

            <fieldset className="fieldset">
          <legend className="fieldset-legend">Recurrence</legend>
          <label className="block"><span className="sr-only">Recurrence</span>
              <select
                value={form.recurrence}
                onChange={(event) => setForm((current) => ({ ...current, recurrence: event.target.value as Recurrence }))}
                className="select select-sm w-full"
              >
                <option value="monthly">Monthly</option>
                <option value="biweekly">Every other week</option>
                <option value="weekly">Weekly</option>
                <option value="one-time">One-time</option>
              </select>
            </label></fieldset>

            <fieldset className="fieldset">
          <legend className="fieldset-legend">Start date</legend>
          <label className="block"><span className="sr-only">Start date</span>
              <input
                type="date"
                value={form.startDate}
                onChange={(event) => setForm((current) => ({ ...current, startDate: event.target.value }))}
                className="input input-sm w-full"
              />
            </label></fieldset>

            <fieldset className="fieldset">
          <legend className="fieldset-legend">Due day</legend>
          <label className="block"><span className="sr-only">Due day</span>
              <input
                type="number"
                min="1"
                max="31"
                value={form.dueDay ?? ""}
                onChange={(event) => setForm((current) => ({ ...current, dueDay: Number(event.target.value) || undefined }))}
                className="input input-sm w-full"
              />
            </label></fieldset>
          </>
        ) : (
          <fieldset className="fieldset">
          <legend className="fieldset-legend">Date</legend>
          <label className="block"><span className="sr-only">Date</span>
            <input
              type="date"
              value={form.date}
              onChange={(event) => setForm((current) => ({ ...current, date: event.target.value }))}
              className="input input-sm w-full"
            />
          </label></fieldset>
        )}

        <div className="card-actions items-end md:col-span-2 xl:col-span-2">
          <Button onClick={submit} className="w-full gap-2" type="button">
            <CalendarPlus className="h-4 w-4" />
            Save {isRecurring ? "recurring item" : "entry"}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
