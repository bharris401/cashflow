import { getAllItems, getStartingBalance } from "@/actions/recurring";
import { EntryDialog } from "@/components/entry-dialog";
import { ForecastDashboard } from "@/components/forecast-dashboard";
import { ShieldCheck } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function Home() {
  const [items, startingBalance] = await Promise.all([getAllItems(), getStartingBalance()]);

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-7xl flex-col px-4 py-6 sm:px-6 lg:px-8">
      <header className="mb-8 flex flex-col gap-4 rounded-2xl border border-slate-800 bg-slate-900/70 p-5 shadow-lg shadow-slate-950/40 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="mb-2 inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 text-xs font-medium uppercase tracking-[0.2em] text-emerald-300">
            <ShieldCheck className="h-3.5 w-3.5" />
            Forecast mode
          </p>
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Cashflow Predictor</h1>
        </div>

        <EntryDialog />
      </header>

      <ForecastDashboard initialItems={items} startingBalance={startingBalance} />
    </main>
  );
}
