import { NextRequest, NextResponse } from "next/server";

const MB_BASE_URL = "https://musicbrainz.org/ws/2";
const USER_AGENT = "Musicboxd/1.0.0 (musicboxd@example.com)";

async function mbFetchSafe(url: string): Promise<Response> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 15000);

  try {
    const response = await fetch(url, {
      headers: {
        "User-Agent": USER_AGENT,
        Accept: "application/json",
      },
      cache: "no-store",
      signal: controller.signal,
    });
    clearTimeout(timeout);
    return response;
  } catch (err) {
    clearTimeout(timeout);
    throw err;
  }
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

    const albumRes = await mbFetchSafe(albumUrl);
    if (!albumRes.ok) {
      const body = await albumRes.text();
      console.error(`[Album] MB Error ${albumRes.status}: ${body}`);
      return NextResponse.json(
        { error: `MusicBrainz error: ${albumRes.status}` },
        { status: albumRes.status }
      );
    }

    const album = await albumRes.json();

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
        const tracksRes = await mbFetchSafe(tracksUrl);

        if (tracksRes.ok) {
          tracks = await tracksRes.json();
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
