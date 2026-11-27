import { getAllItems, getStartingBalance } from "@/actions/recurring";
import { EntryDialog } from "@/components/entry-dialog";
import { ForecastDashboard } from "@/components/forecast-dashboard";
import { LoginForm } from "@/components/login-form";
import { LogoutButton } from "@/components/logout-button";
import { isAuthConfigured, isAuthenticated } from "@/lib/auth";
import { ShieldCheck } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function Home() {
  if (!isAuthConfigured()) {
    return (
      <main className="mx-auto flex min-h-screen w-full max-w-md flex-col justify-center px-4 py-8">
        <div className="rounded-xl border border-orange-500/30 bg-orange-500/10 p-5 text-ui-expense">
          Set <code>CASHFLOW_PASSWORD</code> in the container environment before using this app.
        </div>
      </main>
    );
  }

  if (!(await isAuthenticated())) {
    return <LoginForm />;
  }

  const [items, startingBalance] = await Promise.all([getAllItems(), getStartingBalance()]);

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-7xl flex-col px-4 py-6 sm:px-6 lg:px-8">
      <header className="mb-8 flex flex-col gap-4 rounded-2xl border border-ui-divider bg-ui-surface/70 p-5 shadow-lg shadow-slate-950/40 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="mb-2 inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 text-xs font-medium uppercase tracking-[0.2em] text-ui-income">
            <ShieldCheck className="h-3.5 w-3.5" />
            Forecast mode
          </p>
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Cashflow Predictor</h1>
        </div>

        <div className="flex flex-wrap gap-2">
          <EntryDialog />
          <LogoutButton />
        </div>
      </header>

      <ForecastDashboard initialItems={items} startingBalance={startingBalance} />
    </main>
  );
}
