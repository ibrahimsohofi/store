import { cookies } from "next/headers";
import {
  DEFAULT_LANG,
  type DictionaryKey,
  dirFor,
  isLang,
  type Lang,
  pluralKey,
  translate,
} from "@/lib/i18n";
import { formatNumber } from "@/lib/format";

export const LANGUAGE_COOKIE = "language";

/** Language chosen by the visitor (cookie set by the switcher, default French). */
export async function getLang(): Promise<Lang> {
  try {
    const store = await cookies();
    const value = store.get(LANGUAGE_COOKIE)?.value;
    return isLang(value) ? value : DEFAULT_LANG;
  } catch {
    return DEFAULT_LANG;
  }
}

export type ServerI18n = {
  lang: Lang;
  dir: "ltr" | "rtl";
  t: (key: DictionaryKey, vars?: Record<string, string | number>) => string;
  tp: (base: string, count: number) => string;
};

/** Server-side translator for server components (reads the language cookie). */
export async function getServerI18n(): Promise<ServerI18n> {
  const lang = await getLang();
  return {
    lang,
    dir: dirFor(lang),
    t: (key, vars) => translate(lang, key, vars),
    tp: (base, count) =>
      translate(lang, pluralKey(base, count), { count: formatNumber(count, lang) }),
  };
}
