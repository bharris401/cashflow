"use client";

import { useActionState } from "react";
import { LockKeyhole } from "lucide-react";

import { login, type LoginState } from "@/actions/auth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

const initialState: LoginState = {};

export function LoginForm() {
  const [state, formAction, pending] = useActionState(login, initialState);

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-md flex-col justify-center px-4 py-8">
      <Card>
        <CardHeader>
          <div className="mb-2 flex h-10 w-10 items-center justify-center rounded-md border border-ui-border bg-ui-input">
            <LockKeyhole className="h-5 w-5 text-ui-accent" />
          </div>
          <CardTitle>Cashflow Predictor</CardTitle>
          <CardDescription>Enter the app password to continue.</CardDescription>
        </CardHeader>
        <CardContent>
          <form action={formAction} className="space-y-4">
            <fieldset className="fieldset">
              <legend className="fieldset-legend">Password</legend>
              <label><span className="sr-only">Password</span>
              <input
                name="password"
                type="password"
                required
                autoComplete="current-password"
                className="input input-sm w-full"
              />
            </label></fieldset>
            {state.error ? <p role="alert" className="alert alert-error alert-soft text-sm">{state.error}</p> : null}
            <Button className="w-full" type="submit" disabled={pending} aria-busy={pending}>
              {pending && <span aria-hidden="true" className="loading loading-spinner loading-xs" />}
              {pending ? "Checking..." : "Unlock"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </main>
  );
}
