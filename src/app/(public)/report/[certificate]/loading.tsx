import { Skeleton } from "@/components/ui/skeleton";

export default function ReportLoading() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8 space-y-10 animate-fade-in">
      <div className="flex items-center justify-between">
        <Skeleton className="h-4 w-36 rounded-md" />
        <Skeleton className="h-9 w-28 rounded-xl" />
      </div>

      <div className="flex flex-col lg:flex-row gap-10 lg:gap-16 items-start">
        <div className="w-full lg:w-[380px] shrink-0 flex flex-col items-center">
          <Skeleton className="w-full max-w-85 aspect-[3/4] rounded-3xl" />
        </div>

        <div className="flex-1 w-full space-y-8">
          <div className="space-y-3 border-b border-border/80 pb-6">
            <Skeleton className="h-4 w-32 rounded-md" />
            <Skeleton className="h-9 w-80 rounded-xl" />
            <Skeleton className="h-4 w-48 rounded-md" />
          </div>

          <div className="rounded-3xl border border-border/80 bg-card/60 p-6 space-y-6">
            <div className="flex items-center justify-between">
              <Skeleton className="h-6 w-32 rounded-md" />
              <Skeleton className="h-10 w-20 rounded-xl" />
            </div>
            <Skeleton className="h-4 w-full rounded-full" />
            <div className="grid grid-cols-5 gap-3 pt-2">
              {Array.from({ length: 5 }).map((_, i) => (
                <div
                  key={i}
                  className="flex flex-col items-center space-y-2 rounded-xl border border-border/40 p-3"
                >
                  <Skeleton className="h-3 w-10 rounded-md" />
                  <Skeleton className="h-5 w-8 rounded-md" />
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-3xl border border-border/80 bg-card/60 p-6 space-y-4">
            <Skeleton className="h-5 w-44 rounded-md" />
            <Skeleton className="h-4 w-full rounded-md" />
            <Skeleton className="h-4 w-3/4 rounded-md" />
          </div>
        </div>
      </div>
    </div>
  );
}
