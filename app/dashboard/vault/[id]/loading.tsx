import { Skeleton } from "@/components/ui/Skeleton";

export default function VaultLoading() {
  return (
    <div className="flex flex-col min-h-screen">
      {/* Header gradient area */}
      <div className="px-4 pt-12 pb-6 bg-[var(--surface-2)]">
        <Skeleton className="h-5 w-5 mb-4" />
        <div className="flex items-center gap-3 mb-6">
          <Skeleton className="w-12 h-12 rounded-[var(--radius-xl)]" />
          <div className="flex flex-col gap-1.5">
            <Skeleton className="h-5 w-32" />
            <Skeleton className="h-3 w-16" />
          </div>
        </div>
        <Skeleton className="h-3 w-16 mb-2" />
        <Skeleton className="h-10 w-44 mb-4" />
        <div className="flex gap-3">
          <Skeleton className="h-12 w-28 rounded-[var(--radius-lg)]" />
          <Skeleton className="h-12 w-28 rounded-[var(--radius-lg)]" />
        </div>
      </div>

      <div className="px-4 pt-4 max-w-lg mx-auto w-full flex flex-col gap-4">
        {/* Chart */}
        <div className="p-4 rounded-[var(--radius-xl)] bg-[var(--surface)]">
          <Skeleton className="h-4 w-28 mb-3" />
          <Skeleton className="h-28 w-full" />
        </div>

        {/* Period filters */}
        <div className="flex gap-2">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-8 w-20 rounded-full" />
          ))}
        </div>

        {/* Transaction list */}
        <div className="flex flex-col gap-3 mt-2">
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="flex items-center gap-3 px-3 py-3 rounded-[var(--radius-lg)] bg-[var(--surface)]">
              <Skeleton className="w-9 h-9 rounded-[var(--radius)] flex-shrink-0" />
              <div className="flex-1 flex flex-col gap-1.5">
                <Skeleton className="h-4 w-3/4" />
                <Skeleton className="h-3 w-1/3" />
              </div>
              <Skeleton className="h-4 w-16" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
