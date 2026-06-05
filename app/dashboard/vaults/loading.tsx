import { Skeleton } from "@/components/ui/Skeleton";

export default function VaultsLoading() {
  return (
    <div className="px-4 pt-12 pb-4 max-w-lg mx-auto">
      <Skeleton className="h-7 w-32 mb-6" />
      <div className="flex flex-col gap-3">
        {[1, 2, 3].map((i) => (
          <div key={i} className="flex items-center gap-4 p-4 rounded-[var(--radius-xl)] bg-[var(--surface)]">
            <Skeleton className="w-12 h-12 rounded-[var(--radius-xl)] flex-shrink-0" />
            <div className="flex-1 flex flex-col gap-1.5">
              <Skeleton className="h-4 w-28" />
              <Skeleton className="h-3 w-16" />
            </div>
            <Skeleton className="h-5 w-20" />
          </div>
        ))}
      </div>
    </div>
  );
}
