import { getAllItems } from "@/actions/recurring";
import { RecurringManager } from "@/components/recurring-manager";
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
        <div role="alert" className="alert alert-warning alert-soft">
          Set <code>CASHFLOW_PASSWORD</code> in the container environment before using this app.
        </div>
      </main>
    );
  }

  if (!(await isAuthenticated())) {
    return <LoginForm />;
  }

  const items = await getAllItems();

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-7xl flex-col px-4 py-6 sm:px-6 lg:px-8">
      <header className="navbar mb-8 flex-col items-stretch gap-4 rounded-box border border-base-300 bg-base-100 p-5 shadow-sm sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="badge badge-success badge-soft mb-2 gap-2 uppercase tracking-widest">
            <ShieldCheck className="h-3.5 w-3.5" />
            Forecast mode
          </p>
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Cashflow Predictor</h1>
        </div>

        <div className="flex flex-wrap gap-2">
          <RecurringManager items={items.filter((item) => item.source === "recurring")} />
          <EntryDialog />
          <LogoutButton />
        </div>
      </header>

      <ForecastDashboard initialItems={items} />
    </main>
  );
}
