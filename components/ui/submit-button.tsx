"use client";

import { useFormStatus } from "react-dom";
import { Button, type ButtonProps } from "@/components/ui/button";

export function SubmitButton({ children, pendingText = "Saving…", disabled, ...props }: ButtonProps & { pendingText?: string }) {
  const { pending } = useFormStatus();
  return <Button {...props} type="submit" disabled={disabled || pending} aria-busy={pending}>
    {pending && <span aria-hidden="true" className="loading loading-spinner loading-xs" />}
    <span aria-live="polite">{pending ? pendingText : children}</span>
  </Button>;
}
