import { NextRequest, NextResponse } from "next/server";
import https from "https";

const MB_BASE_URL = "https://musicbrainz.org/ws/2";
const USER_AGENT = "Musicboxd/1.0.0 (musicboxd@example.com)";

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

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ mbid: string }> }
) {
  const { mbid } = await params;

  try {
    // Fetch album (release group) details
    const albumUrl = `${MB_BASE_URL}/release-group/${mbid}?inc=artists+releases+tags+ratings&fmt=json`;
    console.log(`[Album] Fetching: ${mbid}`);

    const albumResult = await httpsGet(albumUrl);
    if (albumResult.status !== 200) {
      console.error(`[Album] MB Error ${albumResult.status}: ${albumResult.data.substring(0, 200)}`);
      return NextResponse.json(
        { error: `MusicBrainz error: ${albumResult.status}` },
        { status: albumResult.status }
      );
    }

    const album = JSON.parse(albumResult.data);

    // Fetch track listing from the best release
    let tracks = null;
    if (album.releases && album.releases.length > 0) {
      const sortedReleases = [...album.releases].sort(
        (a: { "track-count"?: number }, b: { "track-count"?: number }) =>
          (b["track-count"] || 0) - (a["track-count"] || 0)
      );
      const releaseId = sortedReleases[0].id;

      // Rate limit: wait 1.2s before second request
      await new Promise((r) => setTimeout(r, 1200));

      try {
        const tracksUrl = `${MB_BASE_URL}/release/${releaseId}?inc=recordings&fmt=json`;
        const tracksResult = await httpsGet(tracksUrl);

        if (tracksResult.status === 200) {
          tracks = JSON.parse(tracksResult.data);
        }
      } catch (err) {
        console.error("[Album] Failed to fetch tracks:", err);
      }
    }

    return NextResponse.json({ album, tracks });
  } catch (err) {
    console.error("[Album] Route error:", err);
    return NextResponse.json({ error: "Failed to fetch album" }, { status: 500 });
  }
}
