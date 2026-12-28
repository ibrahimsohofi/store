"use client";

import { useRouter } from "next/navigation";
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import {
  type DictionaryKey,
  type Lang,
  dirFor,
  isLang,
  pluralKey,
  translate,
} from "@/lib/i18n";
import { formatNumber } from "@/lib/format";

type LanguageContextValue = {
  lang: Lang;
  dir: "ltr" | "rtl";
  setLang: (lang: Lang) => void;
  t: (key: DictionaryKey, vars?: Record<string, string | number>) => string;
  /** Pluralised translation: tp("cart.items", 3) → "3 articles". */
  tp: (base: string, count: number) => string;
};

const LanguageContext = createContext<LanguageContextValue | null>(null);

export const LANGUAGE_STORAGE_KEY = "language";

export function LanguageProvider({
  initialLang,
  children,
}: {
  initialLang: Lang;
  children: React.ReactNode;
}) {
  const router = useRouter();
  const [lang, setLangState] = useState<Lang>(initialLang);

  // The server also reads the cookie on every render: keep both in sync.
  useEffect(() => {
    setLangState(initialLang);
  }, [initialLang]);

  const setLang = useCallback(
    (next: Lang) => {
      if (!isLang(next)) return;
      setLangState(next);
      const root = document.documentElement;
      root.lang = next;
      root.dir = dirFor(next);
      // 1 year, readable by server components on the next refresh
      document.cookie = `language=${next}; path=/; max-age=31536000; samesite=lax`;
      try {
        window.localStorage.setItem(LANGUAGE_STORAGE_KEY, next);
      } catch {
        /* ignore */
      }
      // Re-render the server components (headers, cards, metadata) in the new language.
      router.refresh();
    },
    [router],
  );

  const value = useMemo<LanguageContextValue>(
    () => ({
      lang,
      dir: dirFor(lang),
      setLang,
      t: (key, vars) => translate(lang, key, vars),
      tp: (base, count) =>
        translate(lang, pluralKey(base, count), { count: formatNumber(count, lang) }),
    }),
    [lang, setLang],
  );

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage(): LanguageContextValue {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error("useLanguage must be used inside <LanguageProvider>");
  return ctx;
}
