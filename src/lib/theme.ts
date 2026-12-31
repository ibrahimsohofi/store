/**
 * Theme (light / dark) is stored in a cookie so the server can render the right colours in the
 * first HTML response — no blocking <script> is needed in the layout (React warns about script tags
 * when a server action re-renders the layout on the client).
 */
import { cookies } from "next/headers";

export const THEME_COOKIE = "theme";
export type SiteTheme = "light" | "dark";

export function isTheme(value: unknown): value is SiteTheme {
  return value === "light" || value === "dark";
}

/** Theme chosen by the visitor (cookie set by the theme toggle, default light). */
export async function getTheme(): Promise<SiteTheme> {
  try {
    const value = (await cookies()).get(THEME_COOKIE)?.value;
    return isTheme(value) ? value : "light";
  } catch {
    return "light";
  }
}
