"use client";

import { useState } from "react";
import { CalendarPlus, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { RecurringForm } from "@/components/recurring-form";

export function EntryDialog() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button className="gap-2 self-start sm:self-auto" type="button" onClick={() => setOpen(true)}>
        <CalendarPlus className="h-4 w-4" />
        Add entry
      </Button>

      {open ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4">
          <div className="relative w-full max-w-5xl rounded-2xl border border-ui-divider bg-ui-surface p-4 shadow-2xl shadow-slate-950/60 sm:p-6">
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="absolute right-4 top-4 inline-flex h-8 w-8 items-center justify-center rounded-full border border-ui-border bg-ui-input text-ui-secondary transition hover:bg-ui-hover"
              aria-label="Close entry form"
            >
              <X className="h-4 w-4" />
            </button>

            <RecurringForm onClose={() => setOpen(false)} />
          </div>
        </div>
      ) : null}
    </>
  );
}
