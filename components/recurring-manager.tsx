"use client";

import { useRef, useState } from "react";
import { ArrowLeft, CalendarSync, Pencil, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { RecurringForm } from "@/components/recurring-form";
import { amountTypeLabels, recurrenceLabels, typeLabels } from "@/lib/forecast-labels";
import type { ForecastItem } from "@/lib/forecast";

const currency = (amount: number) => new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(amount);

export function RecurringManager({ items }: { items: ForecastItem[] }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const selected = items.find((item) => item.id === selectedId);

  return <>
    <Button type="button" variant="outline" onClick={() => { setSelectedId(null); dialog.current?.showModal(); }}>
      <CalendarSync className="h-4 w-4" />Recurring entries
    </Button>
    <dialog ref={dialog} className="modal" aria-labelledby="recurring-dialog-title">
      <div className="modal-box w-[calc(100%-2rem)] max-w-5xl p-0">
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-base-300 bg-base-100 px-4 py-2">
          {selected ? <Button size="sm" variant="ghost" type="button" onClick={() => setSelectedId(null)}><ArrowLeft className="h-4 w-4" />All schedules</Button> : <h2 id="recurring-dialog-title" className="font-semibold">Recurring entries</h2>}
          <Button size="icon" variant="ghost" type="button" aria-label="Close recurring entries" onClick={() => dialog.current?.close()}><X className="h-4 w-4" /></Button>
        </div>
        {selected ? <RecurringForm key={selected.id} initialItem={selected} titleId="recurring-dialog-title" onClose={() => setSelectedId(null)} /> : <div className="space-y-4 p-5">
          <p className="text-sm text-base-content/70">Manage the full schedule here. Editing a row in the forecast changes only that occurrence.</p>
          {!items.length && <p className="alert alert-info alert-soft">No recurring entries yet. Use Add entry and choose Recurring to create a schedule.</p>}
          <ul className="list rounded-box border border-base-300">
            {[...items].sort((a, b) => a.name.localeCompare(b.name)).map((item) => <li key={item.id} data-entry-color={item.backgroundColor} className="list-row items-center">
              <div className="list-col-grow min-w-0">
                <div className="font-medium">{item.name}</div>
                <p className="text-xs text-base-content/70">{recurrenceLabels[item.recurrence]} · starts {item.startDate}{item.recurrence === "monthly" && item.dueDay ? ` · day ${item.dueDay}` : ""}</p>
                <span className={`badge badge-soft badge-xs ${item.type === "income" ? "badge-success" : "badge-warning"}`}>{typeLabels[item.type]} · {amountTypeLabels[item.amountType ?? "set"]}</span>
              </div>
              <span className="font-semibold tabular-nums">{currency(item.amount)}</span>
              <Button type="button" size="icon" variant="ghost" title={`Edit ${item.name} schedule`} aria-label={`Edit ${item.name} schedule`} onClick={() => setSelectedId(item.id)}><Pencil className="h-4 w-4" /></Button>
            </li>)}
          </ul>
        </div>}
      </div>
      <form method="dialog" className="modal-backdrop"><button>Close</button></form>
    </dialog>
  </>;
}
