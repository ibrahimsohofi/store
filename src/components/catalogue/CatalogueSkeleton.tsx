import { Skeleton } from "@/components/ui/skeleton";

/** Streamed fallback: same footprints as the real toolbar + card grid, in brand tone. */
export function CatalogueSkeleton({ cards = 12 }: { cards?: number }) {
  return (
    <div aria-hidden="true">
      <div className="flex flex-wrap items-center gap-3">
        <Skeleton className="h-10 w-28 rounded-xl lg:h-9 lg:w-32" />
        <Skeleton className="h-5 w-24 rounded-md" />
        <Skeleton className="ms-auto h-10 w-40 rounded-xl" />
      </div>
      <div className="mt-5 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3 xl:grid-cols-4">
        {Array.from({ length: cards }).map((_, index) => (
          <div
            key={index}
            className="overflow-hidden rounded-2xl border border-border bg-card"
          >
            <Skeleton className="aspect-[4/3] w-full rounded-none bg-secondary/70" />
            <div className="flex flex-col gap-2 p-4">
              <Skeleton className="h-2.5 w-20 rounded-full bg-secondary/70" />
              <Skeleton className="h-4 w-11/12 rounded-md bg-secondary/70" />
              <Skeleton className="h-4 w-2/3 rounded-md bg-secondary/70" />
              <div className="flex items-center justify-between gap-3 pt-2">
                <Skeleton className="h-6 w-24 rounded-md bg-secondary/70" />
                <Skeleton className="size-10 rounded-xl bg-secondary/70" />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
