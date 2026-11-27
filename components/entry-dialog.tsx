"use client";

import { useRef } from "react";
import { CalendarPlus, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { RecurringForm } from "@/components/recurring-form";

export function EntryDialog() {
  const dialog = useRef<HTMLDialogElement>(null);

  return (
    <>
      <Button className="gap-2 self-start sm:self-auto" type="button" onClick={() => dialog.current?.showModal()}>
        <CalendarPlus className="h-4 w-4" />
        Add entry
      </Button>

        <dialog ref={dialog} className="modal" aria-labelledby="entry-dialog-title">
          <div className="modal-box w-[calc(100%-2rem)] max-w-5xl p-0">
            <div className="sticky top-0 z-10 flex justify-end border-b border-base-300 bg-base-100 px-4 py-2">
            <button
              type="button"
              onClick={() => dialog.current?.close()}
              className="btn btn-sm btn-circle btn-ghost"
              aria-label="Close entry form"
            >
              <X className="h-4 w-4" />
            </button>
            </div>

            <RecurringForm onClose={() => dialog.current?.close()} />
          </div>
          <form method="dialog" className="modal-backdrop"><button aria-label="Close entry form">Close</button></form>
        </dialog>
    </>
  );
}
