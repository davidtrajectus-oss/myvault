import { Skeleton } from "@/components/ui/Skeleton";

export default function TransactionsLoading() {
  return (
    <div className="px-4 pt-12 pb-4 max-w-lg mx-auto">
      <Skeleton className="h-7 w-40 mb-6" />
      <div className="flex flex-col gap-4">
        {["Hoy", "Ayer"].map((label) => (
          <div key={label}>
            <Skeleton className="h-3 w-12 mb-2" />
            <div className="flex flex-col gap-1.5">
              {[1, 2, 3].map((i) => (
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
        ))}
      </div>
    </div>
  );
}
