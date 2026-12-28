import { NextResponse } from "next/server";
import { searchSuggestions } from "@/lib/catalogue";

/** GET /api/search?q=ampoule — typeahead suggestions for the header search. */
export async function GET(request: Request) {
  const url = new URL(request.url);
  const q = (url.searchParams.get("q") ?? "").trim().slice(0, 60);
  if (q.length < 2) {
    return NextResponse.json({ ok: true, q, results: [], total: 0 });
  }
  const { results, total } = await searchSuggestions(q, 6);
  return NextResponse.json(
    { ok: true, q, results, total },
    { headers: { "Cache-Control": "private, max-age=15, stale-while-revalidate=60" } },
  );
}
