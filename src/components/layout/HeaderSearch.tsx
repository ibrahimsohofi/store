"use client";

import { ArrowRight, CornerDownLeft, Loader2, Search } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { PriceLabel } from "@/components/shop/PriceLabel";
import { ProductVisual } from "@/components/shop/ProductVisual";
import type { ProductCardData } from "@/lib/catalogue";
import { refLabel } from "@/lib/format";
import { cn } from "@/lib/utils";

type Suggestion = ProductCardData;
type Variant = "dark" | "light";

const DEBOUNCE_MS = 180;

export function HeaderSearch({
  className,
  onDone,
  autoFocus = false,
  variant = "dark",
}: {
  className?: string;
  onDone?: () => void;
  autoFocus?: boolean;
  /** `dark` sits on the navy header, `light` on the cream drawer. */
  variant?: Variant;
}) {
  const router = useRouter();
  const { t, lang } = useLanguage();
  const listId = useId();

  const [value, setValue] = useState("");
  const [results, setResults] = useState<Suggestion[]>([]);
  const [total, setTotal] = useState(0);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [active, setActive] = useState(-1);
  const [searched, setSearched] = useState("");

  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const abortRef = useRef<AbortController | null>(null);
  const blurTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const query = value.trim();
  const canSearch = query.length >= 2;

  /* ------------------------------------------------------------- fetching -- */
  useEffect(() => {
    if (!canSearch) {
      abortRef.current?.abort();
      setResults([]);
      setTotal(0);
      setLoading(false);
      setOpen(false);
      return;
    }
    setLoading(true);
    const timer = setTimeout(async () => {
      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;
      try {
        const response = await fetch(`/api/search?q=${encodeURIComponent(query)}`, {
          signal: controller.signal,
        });
        const data: { ok?: boolean; results?: Suggestion[]; total?: number } = await response
          .json()
          .catch(() => ({}));
        if (controller.signal.aborted) return;
        setResults(Array.isArray(data.results) ? data.results : []);
        setTotal(typeof data.total === "number" ? data.total : 0);
        setSearched(query);
        setActive(-1);
        setOpen(true);
      } catch {
        /* aborted or offline: keep the previous list, the form still works */
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }, DEBOUNCE_MS);

    return () => clearTimeout(timer);
  }, [query, canSearch]);

  useEffect(() => () => abortRef.current?.abort(), []);

  /* -------------------------------------------------------- close on blur -- */
  useEffect(() => {
    const onPointerDown = (event: PointerEvent) => {
      if (!containerRef.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, []);

  const closeAndDone = () => {
    setOpen(false);
    onDone?.();
  };

  const goTo = (path: string) => {
    closeAndDone();
    router.push(path);
  };

  const submit = () => {
    if (open && active >= 0 && results[active]) {
      goTo(`/produit/${results[active].id}`);
      return;
    }
    goTo(query ? `/catalogue?q=${encodeURIComponent(query)}` : "/catalogue");
  };

  const onKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Escape") {
      setOpen(false);
      return;
    }
    if (!open || results.length === 0) return;
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActive((index) => (index + 1) % results.length);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActive((index) => (index <= 0 ? results.length - 1 : index - 1));
    }
  };

  const dark = variant === "dark";

  return (
    <div ref={containerRef} className={cn("relative", className)}>
      <form
        role="search"
        onSubmit={(event) => {
          event.preventDefault();
          submit();
        }}
      >
        <Search
          className={cn(
            "pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2",
            dark ? "text-white/55" : "text-muted-foreground",
          )}
        />
        <input
          ref={inputRef}
          type="search"
          name="q"
          value={value}
          autoFocus={autoFocus}
          autoComplete="off"
          role="combobox"
          aria-expanded={open}
          aria-controls={listId}
          aria-autocomplete="list"
          aria-activedescendant={active >= 0 ? `${listId}-${active}` : undefined}
          onChange={(event) => {
            setValue(event.target.value);
            setOpen(true);
          }}
          onFocus={() => {
            if (blurTimer.current) clearTimeout(blurTimer.current);
            if (canSearch && results.length > 0) setOpen(true);
          }}
          onKeyDown={onKeyDown}
          placeholder={t("nav.searchPlaceholder")}
          aria-label={t("catalogue.searchLabel")}
          className={cn(
            "h-10 w-full rounded-xl border pe-9 ps-9 text-sm focus:outline-none focus-visible:ring-2",
            dark
              ? "border-white/15 bg-white/10 text-white placeholder:text-white/50 focus:border-brand/70 focus:bg-white/15 focus-visible:ring-brand/40"
              : "border-border bg-card text-foreground placeholder:text-muted-foreground focus:border-brand focus-visible:ring-brand/30",
          )}
        />
        {loading ? (
          <Loader2
            className={cn(
              "pointer-events-none absolute end-3 top-1/2 size-4 -translate-y-1/2 animate-spin",
              dark ? "text-white/55" : "text-muted-foreground",
            )}
          />
        ) : (
          canSearch && (
            <button
              type="button"
              aria-label={t("home.hero.searchCta")}
              onClick={submit}
              className={cn(
                "absolute end-1.5 top-1/2 flex size-7 -translate-y-1/2 items-center justify-center rounded-lg transition-colors",
                dark
                  ? "bg-white/10 text-white hover:bg-brand hover:text-white"
                  : "bg-secondary text-foreground hover:bg-brand hover:text-white",
              )}
            >
              <CornerDownLeft className="size-3.5" />
            </button>
          )
        )}
      </form>

      {open && canSearch && (
        <div
          id={listId}
          role="listbox"
          aria-label={t("search.suggestions")}
          className="paper-card absolute end-0 top-full z-50 mt-2 w-[22rem] max-w-[calc(100vw-1.5rem)] overflow-hidden rounded-2xl bg-card text-foreground shadow-[0_24px_48px_-20px_rgba(7,41,77,0.55)]"
        >
          {results.length > 0 ? (
            <ul className="max-h-[22rem] overflow-y-auto p-1.5">
              {results.map((item, index) => (
                <li key={item.id} role="none">
                  <button
                    id={`${listId}-${index}`}
                    role="option"
                    aria-selected={active === index}
                    type="button"
                    onPointerDown={(event) => event.preventDefault()}
                    onMouseEnter={() => setActive(index)}
                    onClick={() => goTo(`/produit/${item.id}`)}
                    className={cn(
                      "flex w-full items-center gap-3 rounded-xl px-2 py-2 text-start transition-colors",
                      active === index ? "bg-accent" : "hover:bg-secondary",
                    )}
                  >
                    <ProductVisual product={item} lang={lang} size="mini" className="size-11" />
                    <span className="min-w-0 flex-1">
                      <span className="line-clamp-1 block text-[0.8125rem] leading-snug font-semibold">
                        {item.name}
                      </span>
                      <span className="mt-0.5 block font-mono text-[0.625rem] tracking-wide text-muted-foreground">
                        {refLabel(item.id, lang)}
                      </span>
                    </span>
                    <PriceLabel price={item.selling_price} lang={lang} size="sm" className="shrink-0" />
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            !loading && (
              <p className="px-4 py-5 text-center text-sm text-muted-foreground">
                {t("search.noResults", { q: searched || query })}
              </p>
            )
          )}

          {canSearch && (
            <button
              type="button"
              onPointerDown={(event) => event.preventDefault()}
              onClick={() => goTo(`/catalogue?q=${encodeURIComponent(query)}`)}
              className="flex w-full items-center justify-between gap-2 border-t border-border bg-paper px-4 py-3 text-start text-xs font-semibold text-brand transition-colors hover:bg-accent"
            >
              {results.length > 0
                ? t("search.viewAll", { count: Math.max(total, results.length) })
                : t("home.hero.searchCta")}
              <ArrowRight className="size-3.5 rtl:rotate-180" />
            </button>
          )}
        </div>
      )}
    </div>
  );
}
