"use client";

import { useState, useEffect, useCallback } from "react";
import styles from "./search.module.css";

interface SearchResult {
  id: string;
  title: string;
  "primary-type"?: string;
  "first-release-date"?: string;
  "artist-credit"?: Array<{
    name: string;
    artist: { id: string; name: string };
  }>;
  tags?: Array<{ name: string; count: number }>;
}

export default function SearchPage() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);

  // Simple in-memory cache to avoid re-fetching same queries
  const [cache] = useState<Map<string, SearchResult[]>>(() => new Map());

  const search = useCallback(async (q: string) => {
    if (!q.trim()) {
      setResults([]);
      setSearched(false);
      return;
    }

    const key = q.trim().toLowerCase();
    const cached = cache.get(key);
    if (cached) {
      setResults(cached);
      setSearched(true);
      return;
    }

    setLoading(true);
    setSearched(true);
    try {
      const res = await fetch(`/api/musicbrainz/search?q=${encodeURIComponent(q)}&type=release-group&limit=24`);
      const data = await res.json();
      const groups = data["release-groups"] || [];
      cache.set(key, groups);
      setResults(groups);
    } catch (err) {
      console.error("Search error:", err);
      setResults([]);
    } finally {
      setLoading(false);
    }
  }, [cache]);

  // 800ms debounce — MusicBrainz allows max 1 req/sec
  useEffect(() => {
    const timer = setTimeout(() => {
      if (query.length >= 3) search(query);
      else { setResults([]); setSearched(false); }
    }, 800);
    return () => clearTimeout(timer);
  }, [query, search]);

  const getArtistName = (result: SearchResult) =>
    result["artist-credit"]?.[0]?.name || "Unknown Artist";

  const getCoverUrl = (mbid: string) =>
    `https://coverartarchive.org/release-group/${mbid}/front-250`;

  return (
    <div className={styles.page}>
      {/* Header */}
      <nav className={styles.nav}>
        <div className={styles.navContent}>
          <a href="/" className={styles.logo}>
            <span>🎵</span>
            <span className={styles.logoText}>musicboxd</span>
          </a>
        </div>
      </nav>

      <main className={styles.main}>
        <div className={styles.searchHeader}>
          <h1 className={styles.title}>Albüm Ara</h1>
          <p className={styles.subtitle}>
            5.4 milyondan fazla albüm arasında keşfet
          </p>
        </div>

        {/* Search Input */}
        <div className={styles.searchBox}>
          <svg className={styles.searchIcon} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="11" cy="11" r="8" />
            <line x1="21" y1="21" x2="16.65" y2="16.65" />
          </svg>
          <input
            type="text"
            placeholder="Albüm veya sanatçı ara..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className={styles.searchInput}
            autoFocus
          />
          {query && (
            <button className={styles.clearBtn} onClick={() => { setQuery(""); setResults([]); setSearched(false); }}>
              ✕
            </button>
          )}
        </div>

        {/* Loading */}
        {loading && (
          <div className={styles.loadingGrid}>
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className={styles.skeleton}>
                <div className={styles.skeletonImg} />
                <div className={styles.skeletonLine} />
                <div className={styles.skeletonLineShort} />
              </div>
            ))}
          </div>
        )}

        {/* Results */}
        {!loading && results.length > 0 && (
          <div className={styles.resultsGrid}>
            {results.map((result) => (
              <a key={result.id} href={`/album/${result.id}`} className={styles.albumCard}>
                <div className={styles.albumCover}>
                  <img
                    src={getCoverUrl(result.id)}
                    alt={result.title}
                    className={styles.coverImg}
                    onError={(e) => {
                      (e.target as HTMLImageElement).style.display = "none";
                      (e.target as HTMLImageElement).parentElement!.classList.add(styles.noCover);
                    }}
                  />
                  <div className={styles.coverFallback}>🎵</div>
                </div>
                <div className={styles.albumInfo}>
                  <span className={styles.albumTitle}>{result.title}</span>
                  <span className={styles.albumArtist}>{getArtistName(result)}</span>
                  <div className={styles.albumMeta}>
                    {result["primary-type"] && (
                      <span className={styles.tag}>{result["primary-type"]}</span>
                    )}
                    {result["first-release-date"] && (
                      <span className={styles.year}>
                        {result["first-release-date"].substring(0, 4)}
                      </span>
                    )}
                  </div>
                </div>
              </a>
            ))}
          </div>
        )}

        {/* No results */}
        {!loading && searched && results.length === 0 && (
          <div className={styles.empty}>
            <span className={styles.emptyIcon}>🔍</span>
            <p className={styles.emptyText}>
              &ldquo;{query}&rdquo; için sonuç bulunamadı
            </p>
            <p className={styles.emptyHint}>Farklı bir arama deneyin</p>
          </div>
        )}
      </main>
    </div>
  );
}
