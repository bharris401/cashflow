"use client";

import { EntryColorPicker } from "@/components/entry-color-picker";
import { amountTypeLabels, recurrenceLabels, typeLabels } from "@/lib/forecast-labels";

import { useState } from "react";
import { CalendarPlus } from "lucide-react";

import { createEntry, updateRecurringSeries, type CreateEntryInput, type EntryFormMode } from "@/actions/recurring";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { AmountType, ForecastItem, Recurrence } from "@/lib/forecast";

type EntryFormState = {
  mode: EntryFormMode;
  backgroundColor?: ForecastItem["backgroundColor"];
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
  backgroundColor: "none",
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

export function RecurringForm({ onClose, initialItem, titleId = "entry-dialog-title" }: { onClose?: () => void; initialItem?: ForecastItem; titleId?: string }) {
  const [form, setForm] = useState<EntryFormState>(initialItem ? {
    ...defaultItem, ...initialItem, mode: "recurring", amountType: initialItem.amountType ?? "set", date: initialItem.startDate,
  } : defaultItem);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");

  const submit = async () => {
    if (!form.name.trim()) { setError("Enter a name."); return; }
    if (pending) return;
    setPending(true);
    setError("");

    try {
      const input: CreateEntryInput = {
        mode: form.mode,
        name: form.name,
        backgroundColor: form.backgroundColor,
        type: form.type,
        amount: Number(form.amount) || 0,
        amountType: form.amountType,
        date: form.date,
        startDate: form.startDate,
        recurrence: form.recurrence,
        dueDay: form.mode === "recurring" ? form.dueDay : undefined,
        status: form.mode === "recurring" ? (form.amountType === "set" ? "actual" : "estimated") : "actual",
      };
      if (initialItem) {
        await updateRecurringSeries(initialItem.id, { ...input, amountType: form.amountType });
      } else {
        await createEntry(input);
      }

      setForm(defaultItem);
      onClose?.();
    } catch (error) {
      setError(error instanceof Error ? error.message : "Unable to save. Please try again.");
    } finally {
      setPending(false);
    }
  };

  const isRecurring = form.mode === "recurring";

  return (
    <Card className="border-0 bg-transparent shadow-none">
      <CardHeader>
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <CardTitle id={titleId} className="flex items-center gap-2 text-lg">
            <CalendarPlus className="h-4 w-4 text-ui-accent" />
            {initialItem ? "Edit recurring entry" : "Add entry"}
          </CardTitle>

          {!initialItem && <div className="join">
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
          </div>}
        </div>
        {initialItem && <p className="text-sm text-base-content/70">Changes apply to this entire schedule, including generated past dates. Individually edited or skipped occurrences stay unchanged.</p>}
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
            <option value="expense">{typeLabels.expense}</option>
            <option value="income">{typeLabels.income}</option>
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

        <div className="md:col-span-2 xl:col-span-5"><EntryColorPicker value={form.backgroundColor} onChange={(backgroundColor) => setForm((current) => ({ ...current, backgroundColor }))} /></div>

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
                <option value="set">{amountTypeLabels.set}</option>
                <option value="variable">{amountTypeLabels.variable}</option>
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
                <option value="monthly">{recurrenceLabels["monthly"]}</option>
                <option value="biweekly">{recurrenceLabels["biweekly"]}</option>
                <option value="weekly">{recurrenceLabels["weekly"]}</option>
                <option value="one-time">{recurrenceLabels["one-time"]}</option>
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

        {error && <p role="alert" className="alert alert-error alert-soft md:col-span-2 xl:col-span-5">{error}</p>}
        <div className="card-actions items-end md:col-span-2 xl:col-span-2">
          <Button onClick={submit} aria-busy={pending} disabled={pending} className="w-full gap-2" type="button">
            {pending ? <span aria-hidden="true" className="loading loading-spinner loading-xs" /> : <CalendarPlus className="h-4 w-4" />}
            {pending ? "Saving?" : initialItem ? "Save schedule" : isRecurring ? "Save recurring item" : "Save entry"}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
