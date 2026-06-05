import { Skeleton } from "@/components/ui/Skeleton";

export default function DashboardLoading() {
  return (
    <div className="flex flex-col px-4 pt-12 pb-4 max-w-lg mx-auto w-full gap-8">
      {/* Saludo */}
      <div className="flex flex-col gap-2">
        <Skeleton className="h-3 w-24" />
        <Skeleton className="h-7 w-40" />
      </div>

      {/* Balance card */}
      <div className="p-6 rounded-[var(--radius-2xl)] bg-[var(--surface)]">
        <Skeleton className="h-3 w-20 mb-3" />
        <Skeleton className="h-10 w-48 mb-4" />
        <div className="flex gap-4">
          <Skeleton className="h-8 w-28" />
          <Skeleton className="h-8 w-28" />
        </div>
      </div>

      {/* Vault cards */}
      <div>
        <Skeleton className="h-5 w-24 mb-3" />
        <div className="flex gap-3 overflow-hidden">
          {[1, 2, 3].map((i) => (
            <div key={i} className="w-44 flex-shrink-0 rounded-[var(--radius-2xl)] bg-[var(--surface)] p-4">
              <div className="flex justify-between mb-4">
                <Skeleton className="w-9 h-9 rounded-[var(--radius-lg)]" />
                <Skeleton className="h-4 w-10" />
              </div>
              <Skeleton className="h-3 w-20 mb-2" />
              <Skeleton className="h-6 w-28" />
            </div>
          ))}
        </div>
      </div>

      {/* Chart */}
      <div className="p-4 rounded-[var(--radius-xl)] bg-[var(--surface)]">
        <Skeleton className="h-4 w-32 mb-4" />
        <Skeleton className="h-28 w-full" />
      </div>
    </div>
  );
}
