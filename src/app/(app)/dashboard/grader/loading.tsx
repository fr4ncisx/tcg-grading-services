import { Skeleton } from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <div className="animate-in fade-in duration-300">
      <Skeleton className="h-8 w-64" />
      <Skeleton className="mt-2 h-4 w-80 max-w-full" />
      <div className="mt-6 space-y-3">
        {Array.from({ length: 7 }).map((_, i) => (
          <Skeleton
            key={i}
            className="flex h-16 items-center justify-between rounded-xl px-4"
          >
            <span className="sr-only">Cargando</span>
          </Skeleton>
        ))}
      </div>
    </div>
  );
}
