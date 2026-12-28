import Image from "next/image";
import Link from "next/link";
import { cn } from "@/lib/utils";

export function Logo({
  onDark = false,
  compact = false,
  tagline = "Quincaillerie · Droguerie",
  className,
}: {
  onDark?: boolean;
  compact?: boolean;
  tagline?: string;
  className?: string;
}) {
  return (
    <Link href="/" className={cn("group flex shrink-0 items-center gap-3", className)}>
      <span className="relative flex size-11 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-white shadow-[0_8px_18px_-10px_rgba(0,0,0,0.6)] ring-1 ring-black/10">
        <Image
          src="/sohofibrico_icon.webp"
          alt="SOHOFI BRICO"
          width={44}
          height={44}
          priority
          className="size-11 object-contain"
        />
      </span>
      <span className="flex flex-col leading-none">
        <span
          className={cn(
            "text-[1.15rem] font-extrabold tracking-[-0.03em]",
            onDark ? "text-white" : "text-navy dark:text-foreground",
          )}
        >
          SOHOFI<span className="text-brand">BRICO</span>
        </span>
        {!compact && (
          <span
            className={cn(
              "kicker mt-1.5 text-[0.5625rem]",
              onDark ? "text-white/55" : "text-muted-foreground",
            )}
          >
            {tagline}
          </span>
        )}
      </span>
    </Link>
  );
}
