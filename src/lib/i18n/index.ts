import { ar } from "./ar";
import { fr, type DictionaryKey } from "./fr";

export type Lang = "fr" | "ar";
export const LANGS: Lang[] = ["fr", "ar"];
export const DEFAULT_LANG: Lang = "fr";
export const dictionaries: Record<Lang, Record<DictionaryKey, string>> = { fr, ar };
export type { DictionaryKey };

export function isLang(value: unknown): value is Lang {
  return value === "fr" || value === "ar";
}

/** Fixed locale so a visitor's browser language never changes the wording. */
export const htmlLang: Record<Lang, string> = { fr: "fr", ar: "ar" };
export const dirFor = (lang: Lang): "ltr" | "rtl" => (lang === "ar" ? "rtl" : "ltr");

export function translate(
  lang: Lang,
  key: DictionaryKey,
  vars?: Record<string, string | number>,
): string {
  const template = dictionaries[lang][key] ?? dictionaries.fr[key] ?? key;
  if (!vars) return template;
  return template.replace(/\{(\w+)\}/g, (_, name: string) =>
    name in vars ? String(vars[name]) : `{${name}}`,
  );
}

/** Picks `<base>.zero` / `<base>.one` / `<base>.other` for a count. */
export function pluralKey(base: string, count: number): DictionaryKey {
  const suffix = count === 0 ? "zero" : count === 1 ? "one" : "other";
  return `${base}.${suffix}` as DictionaryKey;
}

/** Localized label helper for catalogue rows (French / Arabic columns from MySQL). */
export function localized(
  base: string,
  frValue: string | null | undefined,
  arValue: string | null | undefined,
  lang: Lang,
): string {
  const candidate = lang === "ar" ? arValue : frValue;
  if (candidate && candidate.trim() !== "") return candidate;
  return base;
}
