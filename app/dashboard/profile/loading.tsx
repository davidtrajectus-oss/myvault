import { Skeleton } from "@/components/ui/Skeleton";

export default function ProfileLoading() {
  return (
    <div className="px-4 pt-12 pb-4 max-w-lg mx-auto flex flex-col gap-4">
      <Skeleton className="h-7 w-24 mb-2" />
      <div className="p-5 rounded-[var(--radius-2xl)] bg-[var(--surface)]">
        <Skeleton className="w-16 h-16 rounded-full mb-4" />
        <Skeleton className="h-6 w-36 mb-1" />
        <Skeleton className="h-4 w-48 mb-3" />
        <Skeleton className="h-6 w-24 rounded-full" />
      </div>
      <div className="p-4 rounded-[var(--radius-xl)] bg-[var(--surface)]">
        <div className="flex justify-between">
          <Skeleton className="h-4 w-12" />
          <Skeleton className="h-4 w-16" />
        </div>
      </div>
      <Skeleton className="h-12 w-full rounded-[var(--radius-lg)]" />
    </div>
  );
}
