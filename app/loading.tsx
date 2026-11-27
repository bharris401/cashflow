export default function Loading() {
  return (
    <main className="mx-auto w-full max-w-7xl space-y-6 px-4 py-6 sm:px-6 lg:px-8" aria-busy="true" aria-label="Loading cashflow forecast">
      <p role="status" className="flex items-center gap-2 text-sm text-base-content/70">
        <span aria-hidden="true" className="loading loading-spinner loading-sm text-primary" />Loading forecast…
      </p>
      <div aria-hidden="true" className="space-y-6">
        <div className="card card-border bg-base-100"><div className="card-body flex-row flex-wrap items-center justify-between gap-4">
          <div className="space-y-3"><div className="skeleton h-4 w-28" /><div className="skeleton h-8 w-52" /></div>
          <div className="skeleton h-10 w-48" />
        </div></div>
        <div className="grid gap-4 md:grid-cols-3">{Array.from({ length: 3 }, (_, index) => <div key={index} className="card card-border bg-base-100"><div className="card-body gap-3">
          <div className="skeleton h-4 w-24" /><div className="skeleton h-8 w-36" /><div className="skeleton h-3 w-40" />
        </div></div>)}</div>
        <div className="card card-border bg-base-100"><div className="card-body gap-5">
          <div className="skeleton h-6 w-40" />
          <div className="flex flex-wrap gap-3"><div className="skeleton h-9 w-44" /><div className="skeleton h-9 w-64" /><div className="skeleton h-9 w-24" /></div>
          <div className="divide-y divide-base-300">{Array.from({ length: 8 }, (_, index) => <div key={index} className="flex items-center gap-5 py-4">
            <div className="skeleton h-4 w-24" /><div className="skeleton h-4 w-1/3" /><div className="skeleton ml-auto h-4 w-24" />
          </div>)}</div>
        </div></div>
      </div>
    </main>
  );
}
