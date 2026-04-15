/**
 * Cover Art Archive Client
 *
 * Fetches album cover art from the Cover Art Archive (archive.org).
 * Free, no API key needed.
 */

const CAA_BASE_URL = "https://coverartarchive.org";

/**
 * Get the front cover URL for a release group (album)
 * Returns the direct image URL or null if not found
 */
export async function getCoverArtUrl(
  releaseGroupMbid: string
): Promise<string | null> {
  try {
    // Try release group first (most reliable for albums)
    const response = await fetch(
      `${CAA_BASE_URL}/release-group/${releaseGroupMbid}/front-500`,
      { redirect: "follow" }
    );

    if (response.ok) {
      return response.url;
    }

    return null;
  } catch {
    return null;
  }
}

/**
 * Get cover art for a specific release (fallback)
 */
export async function getReleaseCoverArtUrl(
  releaseMbid: string
): Promise<string | null> {
  try {
    const response = await fetch(
      `${CAA_BASE_URL}/release/${releaseMbid}/front-500`,
      { redirect: "follow" }
    );

    if (response.ok) {
      return response.url;
    }

    return null;
  } catch {
    return null;
  }
}

/**
 * Build a cover art URL (without fetching)
 * Use this for <img> src when you want the browser to handle redirects
 */
export function buildCoverArtUrl(
  releaseGroupMbid: string,
  size: 250 | 500 | 1200 = 500
): string {
  return `${CAA_BASE_URL}/release-group/${releaseGroupMbid}/front-${size}`;
}
