import { NextResponse, type NextRequest } from "next/server";
import { searchApps } from "@/lib/queries";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MIN_LENGTH = 2;
const MAX_LENGTH = 100;
const DEFAULT_LIMIT = 8;
const MAX_LIMIT = 20;

export async function GET(request: NextRequest) {
  const url = new URL(request.url);
  const query = (url.searchParams.get("q") ?? "").trim().slice(0, MAX_LENGTH);
  const requestedLimit = Number.parseInt(url.searchParams.get("limit") ?? "", 10);
  const limit = Number.isFinite(requestedLimit) && requestedLimit > 0 ? Math.min(requestedLimit, MAX_LIMIT) : DEFAULT_LIMIT;

  if (query.length < MIN_LENGTH) {
    return NextResponse.json([], { headers: { "Cache-Control": "no-store" } });
  }

  const apps = await searchApps(query, limit);
  const suggestions = apps.map((app) => ({
    slug: app.slug,
    name: app.name,
    iconUrl: app.iconUrl,
    modLabel: app.modLabel,
    version: app.version,
    categoryName: app.category.name,
  }));

  return NextResponse.json(suggestions, {
    headers: { "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300" },
  });
}
