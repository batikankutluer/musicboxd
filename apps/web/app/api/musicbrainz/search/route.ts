import { NextRequest, NextResponse } from "next/server";
import https from "https";

const MB_BASE_URL = "https://musicbrainz.org/ws/2";
const USER_AGENT = "Musicboxd/1.0.0 (musicboxd@example.com)";

// Server-side rate limiter: max 1 request per 1.2 seconds to MusicBrainz
let lastRequestTime = 0;
async function waitForRateLimit() {
  const now = Date.now();
  const elapsed = now - lastRequestTime;
  if (elapsed < 1200) {
    await new Promise((r) => setTimeout(r, 1200 - elapsed));
  }
  lastRequestTime = Date.now();
}

function escapeLucene(query: string): string {
  return query.replace(/([+\-&|!(){}[\]^"~*?:\\/])/g, "\\$1");
}

/**
 * Use Node.js native https module to avoid Turbopack/undici ECONNRESET issues.
 */
function httpsGet(url: string): Promise<{ status: number; data: string }> {
  return new Promise((resolve, reject) => {
    const req = https.get(
      url,
      {
        headers: {
          "User-Agent": USER_AGENT,
          Accept: "application/json",
        },
        timeout: 15000,
      },
      (res) => {
        let data = "";
        res.on("data", (chunk) => (data += chunk));
        res.on("end", () => resolve({ status: res.statusCode || 500, data }));
      }
    );
    req.on("error", reject);
    req.on("timeout", () => {
      req.destroy();
      reject(new Error("Request timeout"));
    });
  });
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

    await waitForRateLimit();
    const { status, data } = await httpsGet(url.toString());

    if (status !== 200) {
      console.error(`[Search Error] ${status}: ${data.substring(0, 200)}`);
      return NextResponse.json(
        { error: `MusicBrainz API error: ${status}` },
        { status }
      );
    }

    return NextResponse.json(JSON.parse(data));
  } catch (err) {
    console.error("[Search] Failed:", err);
    return NextResponse.json({ error: "Failed to fetch from MusicBrainz" }, { status: 500 });
  }
}
