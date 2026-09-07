import { Skeleton } from "@/components/ui/skeleton";

export default function PopulationLoading() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8 space-y-10 animate-fade-in">
      <div className="space-y-3 border-b border-border/80 pb-6">
        <Skeleton className="h-6 w-36 rounded-full" />
        <Skeleton className="h-10 w-80 rounded-xl" />
        <Skeleton className="h-4 w-96 rounded-lg" />
      </div>

      <div className="flex gap-4">
        <Skeleton className="h-10 flex-1 rounded-xl" />
        <Skeleton className="h-10 w-32 rounded-xl" />
      </div>

      <div className="rounded-3xl border border-border/80 bg-card/60 p-6 space-y-4">
        <Skeleton className="h-6 w-48 rounded-md" />
        <div className="space-y-3 pt-2">
          {Array.from({ length: 6 }).map((_, i) => (
            <div
              key={i}
              className="flex items-center justify-between border-b border-border/30 pb-3"
            >
              <Skeleton className="h-4 w-60 rounded-md" />
              <Skeleton className="h-4 w-24 rounded-md" />
              <Skeleton className="h-4 w-16 rounded-md" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
