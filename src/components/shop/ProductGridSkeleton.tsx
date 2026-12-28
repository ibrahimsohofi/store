import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

/** Card-grid placeholder used while secondary product lists stream in. */
export function ProductGridSkeleton({ count = 4, className }: { count?: number; className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={cn("grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3 xl:grid-cols-4", className)}
    >
      {Array.from({ length: count }).map((_, index) => (
        <div key={index} className="overflow-hidden rounded-2xl border border-border bg-card">
          <Skeleton className="aspect-[4/3] w-full rounded-none bg-secondary/70" />
          <div className="flex flex-col gap-2 p-4">
            <Skeleton className="h-2.5 w-20 rounded-full bg-secondary/70" />
            <Skeleton className="h-4 w-11/12 rounded-md bg-secondary/70" />
            <div className="flex items-center justify-between gap-3 pt-2">
              <Skeleton className="h-6 w-24 rounded-md bg-secondary/70" />
              <Skeleton className="size-10 rounded-xl bg-secondary/70" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
