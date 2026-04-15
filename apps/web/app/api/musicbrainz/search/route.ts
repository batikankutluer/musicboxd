import { NextRequest, NextResponse } from "next/server";

const MB_BASE_URL = "https://musicbrainz.org/ws/2";
const USER_AGENT = "Musicboxd/1.0.0 (musicboxd@example.com)";

/**
 * Escape Lucene special characters in query string.
 */
function escapeLucene(query: string): string {
  return query.replace(/([+\-&|!(){}[\]^"~*?:\\/])/g, "\\$1");
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const query = searchParams.get("q");
  const type = searchParams.get("type") || "release-group";
  const limit = searchParams.get("limit") || "20";
  const offset = searchParams.get("offset") || "0";

  if (!query) {
    return NextResponse.json({ error: "Query parameter 'q' is required" }, { status: 400 });
  }

  try {
    const escapedQuery = escapeLucene(query.trim());
    const url = new URL(`${MB_BASE_URL}/${type}/`);
    url.searchParams.set("query", escapedQuery);
    url.searchParams.set("limit", limit);
    url.searchParams.set("offset", offset);
    url.searchParams.set("fmt", "json");

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 15000);

    const response = await fetch(url.toString(), {
      headers: {
        "User-Agent": USER_AGENT,
        Accept: "application/json",
      },
      cache: "no-store",
      signal: controller.signal,
    });

    clearTimeout(timeout);

    if (!response.ok) {
      const body = await response.text();
      console.error(`[Search Error] ${response.status}: ${body}`);
      return NextResponse.json(
        { error: `MusicBrainz API error: ${response.status}` },
        { status: response.status }
      );
    }

    const data = await response.json();
    return NextResponse.json(data);
  } catch (err) {
    console.error("[Search] Failed:", err);
    return NextResponse.json({ error: "Failed to fetch from MusicBrainz" }, { status: 500 });
  }
}
