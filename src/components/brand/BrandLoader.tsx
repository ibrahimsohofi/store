import Image from "next/image";
import { cn } from "@/lib/utils";

/** Animated brand loader — same wordmark language as the manager apps. */
export function BrandLoader({
  label = "Chargement…",
  className,
}: {
  label?: string;
  className?: string;
}) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={cn("flex flex-col items-center justify-center gap-4 py-20", className)}
    >
      <span className="flex size-16 items-center justify-center rounded-2xl bg-white shadow-[0_16px_32px_-18px_rgba(7,41,77,0.7)] ring-1 ring-black/5">
        <Image src="/sohofibrico_icon.webp" alt="" width={56} height={56} className="size-14 object-contain" />
      </span>
      <span className="text-xl font-extrabold tracking-[-0.03em] text-navy dark:text-foreground">
        SOHOFI<span className="text-brand">BRICO</span>
      </span>
      <span className="relative h-1 w-44 overflow-hidden rounded-full bg-foreground/10">
        <span className="loader-bar absolute inset-0" />
      </span>
      <span className="kicker text-muted-foreground">{label}</span>
    </div>
  );
}
