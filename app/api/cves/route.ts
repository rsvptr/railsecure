import { NextResponse } from "next/server";
import { fetchCves } from "@/lib/nvd";
import { clientKey, rateLimit } from "@/lib/rate-limit";

export const runtime = "nodejs";

// The feed proxies NVD (no model spend), so this is a looser abuse ceiling.
const CVE_RATE_LIMIT = 60;
const CVE_RATE_WINDOW_MS = 60_000;

export async function GET(request: Request) {
  try {
    const key = clientKey(request, "cves");
    if (key) {
      const limit = rateLimit(key, CVE_RATE_LIMIT, CVE_RATE_WINDOW_MS);
      if (!limit.ok) {
        return NextResponse.json(
          { error: "Too many requests. Please wait a moment and try again." },
          { status: 429, headers: { "Retry-After": String(limit.retryAfterSec) } },
        );
      }
    }

    const { searchParams } = new URL(request.url);
    const data = await fetchCves({
      days: Number(searchParams.get("days") ?? "30"),
      limit: Number(searchParams.get("limit") ?? "12"),
      query: searchParams.get("query") ?? "",
      severity: searchParams.get("severity") ?? "ALL",
      kevOnly: searchParams.get("kevOnly") === "true",
    });

    return NextResponse.json(data);
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { error: "Unable to retrieve NVD data right now." },
      { status: 502 },
    );
  }
}
