/**
 * MusicBrainz API Client
 *
 * This is Musicboxd's equivalent of Letterboxd's TMDB client.
 * Handles all communication with MusicBrainz, including rate limiting (1 req/sec).
 */

import type {
  MBReleaseGroup,
  MBArtist,
  MBSearchResult,
  MBRelease,
} from "./types";

const MB_BASE_URL = "https://musicbrainz.org/ws/2";
const USER_AGENT =
  process.env.MUSICBRAINZ_USER_AGENT || "Musicboxd/1.0.0 (musicboxd@example.com)";

/** Simple rate limiter: max 1 request per second */
class RateLimiter {
  private lastRequestTime = 0;
  private queue: Array<() => void> = [];
  private processing = false;

  async wait(): Promise<void> {
    return new Promise((resolve) => {
      this.queue.push(resolve);
      if (!this.processing) this.processQueue();
    });
  }

  private async processQueue() {
    this.processing = true;
    while (this.queue.length > 0) {
      const now = Date.now();
      const elapsed = now - this.lastRequestTime;
      if (elapsed < 1100) {
        await new Promise((r) => setTimeout(r, 1100 - elapsed));
      }
      this.lastRequestTime = Date.now();
      const resolve = this.queue.shift();
      resolve?.();
    }
    this.processing = false;
  }
}

const rateLimiter = new RateLimiter();

async function mbFetch<T>(path: string, params: Record<string, string> = {}): Promise<T> {
  await rateLimiter.wait();

  const url = new URL(`${MB_BASE_URL}${path}`);
  url.searchParams.set("fmt", "json");
  Object.entries(params).forEach(([k, v]) => url.searchParams.set(k, v));

  const response = await fetch(url.toString(), {
    headers: {
      "User-Agent": USER_AGENT,
      Accept: "application/json",
    },
  });

  if (!response.ok) {
    throw new Error(`MusicBrainz API error: ${response.status} ${response.statusText}`);
  }

  return response.json() as Promise<T>;
}

export class MusicBrainzClient {
  /**
   * Search for albums (release groups)
   * Like Letterboxd searching TMDB for films
   */
  static async searchAlbums(
    query: string,
    limit = 20,
    offset = 0
  ): Promise<MBSearchResult<MBReleaseGroup>> {
    return mbFetch<MBSearchResult<MBReleaseGroup>>("/release-group/", {
      query,
      limit: String(limit),
      offset: String(offset),
    });
  }

  /** Search for artists */
  static async searchArtists(
    query: string,
    limit = 20,
    offset = 0
  ): Promise<MBSearchResult<MBArtist>> {
    return mbFetch<MBSearchResult<MBArtist>>("/artist/", {
      query,
      limit: String(limit),
      offset: String(offset),
    });
  }

  /**
   * Get album details by MBID
   * Like Letterboxd fetching film details from TMDB by ID
   */
  static async getAlbum(mbid: string): Promise<MBReleaseGroup> {
    return mbFetch<MBReleaseGroup>(`/release-group/${mbid}`, {
      inc: "artists+releases+tags",
    });
  }

  /** Get artist details by MBID */
  static async getArtist(mbid: string): Promise<MBArtist> {
    return mbFetch<MBArtist>(`/artist/${mbid}`, {
      inc: "release-groups+tags",
    });
  }

  /** Get release details (for track listing) */
  static async getRelease(mbid: string): Promise<MBRelease> {
    return mbFetch<MBRelease>(`/release/${mbid}`, {
      inc: "recordings",
    });
  }

  /**
   * Get artist discography
   * Fetches all release groups by an artist
   */
  static async getArtistAlbums(
    artistMbid: string,
    type = "album",
    limit = 100,
    offset = 0
  ): Promise<MBSearchResult<MBReleaseGroup>> {
    return mbFetch<MBSearchResult<MBReleaseGroup>>("/release-group/", {
      query: `arid:${artistMbid} AND primarytype:${type}`,
      limit: String(limit),
      offset: String(offset),
    });
  }
}
