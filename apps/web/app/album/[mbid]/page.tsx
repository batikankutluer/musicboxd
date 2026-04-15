"use client";

import { useState, useEffect, use } from "react";
import { createClient } from "@/lib/supabase/client";
import styles from "./album.module.css";

interface AlbumData {
  id: string;
  title: string;
  "primary-type"?: string;
  "first-release-date"?: string;
  "artist-credit"?: Array<{
    name: string;
    artist: { id: string; name: string };
  }>;
  tags?: Array<{ name: string; count: number }>;
  releases?: Array<{ id: string; title: string; date?: string; country?: string }>;
}

interface TrackData {
  media?: Array<{
    position: number;
    tracks?: Array<{
      number: string;
      title: string;
      length?: number;
      recording: { id: string; title: string; length?: number };
    }>;
  }>;
}

function formatDuration(ms: number): string {
  const minutes = Math.floor(ms / 60000);
  const seconds = Math.floor((ms % 60000) / 1000);
  return `${minutes}:${seconds.toString().padStart(2, "0")}`;
}

function StarRatingInteractive({
  value,
  onChange,
}: {
  value: number;
  onChange: (v: number) => void;
}) {
  const [hover, setHover] = useState<number | null>(null);

  // Half-star support: clicking left half = x.0, right half = x.5 would be complex
  // Instead: support 0.5 increments via half-star buttons
  const stars = [0.5, 1, 1.5, 2, 2.5, 3, 3.5, 4, 4.5, 5];
  const display = hover ?? value;

  return (
    <div className={styles.ratingContainer}>
      <div className={styles.starRow}>
        {[1, 2, 3, 4, 5].map((star) => {
          const isFull = display >= star;
          const isHalf = !isFull && display >= star - 0.5;

          return (
            <div key={star} className={styles.starWrapper}>
              {/* Left half — gives x-0.5 */}
              <button
                className={styles.starHalf}
                onClick={() => onChange(star - 0.5 === value ? 0 : star - 0.5)}
                onMouseEnter={() => setHover(star - 0.5)}
                onMouseLeave={() => setHover(null)}
                aria-label={`${star - 0.5} yıldız`}
              />
              {/* Right half — gives x.0 */}
              <button
                className={styles.starHalf}
                onClick={() => onChange(star === value ? 0 : star)}
                onMouseEnter={() => setHover(star)}
                onMouseLeave={() => setHover(null)}
                aria-label={`${star} yıldız`}
              />
              {/* Visual star */}
              <span
                className={`${styles.starDisplay} ${isFull ? styles.starFilled : ""} ${isHalf ? styles.starHalfFilled : ""}`}
              >
                ★
              </span>
            </div>
          );
        })}
      </div>
      {value > 0 && (
        <span className={styles.ratingLabel}>{value}/5</span>
      )}
    </div>
  );
}

export default function AlbumPage({ params }: { params: Promise<{ mbid: string }> }) {
  const { mbid } = use(params);
  const [album, setAlbum] = useState<AlbumData | null>(null);
  const [tracks, setTracks] = useState<TrackData | null>(null);
  const [loading, setLoading] = useState(true);
  const [userRating, setUserRating] = useState(0);
  const [reviewText, setReviewText] = useState("");
  const [imgError, setImgError] = useState(false);
  const [user, setUser] = useState<{ id: string } | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const supabase = createClient();

  useEffect(() => {
    // Check auth
    supabase.auth.getUser().then(({ data: { user } }) => {
      setUser(user);
    });

    // Fetch album
    async function fetchAlbum() {
      try {
        const res = await fetch(`/api/musicbrainz/album/${mbid}`);
        const data = await res.json();
        setAlbum(data.album);
        setTracks(data.tracks);
      } catch (err) {
        console.error("Failed to fetch album:", err);
      } finally {
        setLoading(false);
      }
    }
    fetchAlbum();
  }, [mbid]);

  const handleSubmitReview = async () => {
    if (!user) {
      window.location.href = "/login";
      return;
    }
    if (userRating === 0 && !reviewText.trim()) return;

    setSubmitting(true);
    setSubmitError(null);

    try {
      // First ensure album exists in our DB (cache it)
      const artistName = album?.["artist-credit"]?.[0]?.name || "Unknown";
      const { data: dbAlbum, error: albumErr } = await supabase
        .from("albums")
        .upsert({
          mbid,
          title: album?.title || "Unknown",
          artist_name: artistName,
          primary_type: album?.["primary-type"] || "Album",
          release_date: album?.["first-release-date"] || null,
          cover_art_url: `https://coverartarchive.org/release-group/${mbid}/front-500`,
        }, { onConflict: "mbid" })
        .select("id")
        .single();

      if (albumErr) throw albumErr;

      // Submit review
      const { error: reviewErr } = await supabase
        .from("reviews")
        .upsert({
          user_id: user.id,
          album_id: dbAlbum.id,
          rating: userRating > 0 ? userRating : null,
          content: reviewText.trim() || null,
          listen_date: new Date().toISOString().split("T")[0],
        }, { onConflict: "user_id,album_id" });

      if (reviewErr) throw reviewErr;

      setSubmitted(true);
    } catch (err: unknown) {
      console.error("Review submit error:", err);
      setSubmitError(err instanceof Error ? err.message : "Yorum gönderilemedi");
    } finally {
      setSubmitting(false);
    }
  };

  const artistName = album?.["artist-credit"]?.[0]?.name || "Unknown Artist";
  const artistMbid = album?.["artist-credit"]?.[0]?.artist?.id;
  const releaseYear = album?.["first-release-date"]?.substring(0, 4);
  const coverUrl = `https://coverartarchive.org/release-group/${mbid}/front-500`;
  const sortedTags = album?.tags?.sort((a, b) => b.count - a.count).slice(0, 8) || [];
  const allTracks = tracks?.media?.flatMap((m) => m.tracks || []) || [];

  if (loading) {
    return (
      <div className={styles.page}>
        <nav className={styles.nav}>
          <div className={styles.navContent}>
            <a href="/" className={styles.logo}><span>🎵</span><span className={styles.logoText}>musicboxd</span></a>
          </div>
        </nav>
        <main className={styles.main}>
          <div className={styles.loadingSkeleton}>
            <div className={styles.skeletonCover} />
            <div className={styles.skeletonInfo}>
              <div className={styles.skeletonTitle} />
              <div className={styles.skeletonLine} />
              <div className={styles.skeletonLine} />
            </div>
          </div>
        </main>
      </div>
    );
  }

  if (!album) {
    return (
      <div className={styles.page}>
        <nav className={styles.nav}>
          <div className={styles.navContent}>
            <a href="/" className={styles.logo}><span>🎵</span><span className={styles.logoText}>musicboxd</span></a>
          </div>
        </nav>
        <main className={styles.main}>
          <div className={styles.error}>
            <p>Albüm bulunamadı</p>
            <a href="/search" className={styles.backLink}>← Aramaya dön</a>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className={styles.page}>
      {/* Nav */}
      <nav className={styles.nav}>
        <div className={styles.navContent}>
          <a href="/" className={styles.logo}><span>🎵</span><span className={styles.logoText}>musicboxd</span></a>
          <a href="/search" className={styles.searchLink}>Ara</a>
        </div>
      </nav>

      {/* Hero Background */}
      <div className={styles.heroBg}>
        {!imgError && <img src={coverUrl} alt="" className={styles.heroBgImg} onError={() => setImgError(true)} />}
        <div className={styles.heroBgOverlay} />
      </div>

      <main className={styles.main}>
        {/* Album Header */}
        <section className={styles.albumHeader}>
          <div className={styles.coverWrapper}>
            {!imgError ? (
              <img src={coverUrl} alt={album.title} className={styles.cover} onError={() => setImgError(true)} />
            ) : (
              <div className={styles.coverPlaceholder}>🎵</div>
            )}
          </div>

          <div className={styles.albumMeta}>
            <div className={styles.typeTag}>{album["primary-type"] || "Album"}</div>
            <h1 className={styles.albumTitle}>{album.title}</h1>
            <div className={styles.artistRow}>
              <a href={artistMbid ? `/artist/${artistMbid}` : "#"} className={styles.artistLink}>
                {artistName}
              </a>
              {releaseYear && <span className={styles.year}>{releaseYear}</span>}
            </div>

            {/* Tags */}
            {sortedTags.length > 0 && (
              <div className={styles.tagsRow}>
                {sortedTags.map((tag) => (
                  <span key={tag.name} className={styles.tagChip}>{tag.name}</span>
                ))}
              </div>
            )}

            {/* Rating & Review */}
            <div className={styles.reviewCard}>
              <div className={styles.ratingSection}>
                <h3 className={styles.sectionLabel}>Puanla</h3>
                <StarRatingInteractive value={userRating} onChange={setUserRating} />
              </div>

              {submitted ? (
                <div className={styles.successMessage}>
                  <span>✅</span> Yorumun kaydedildi!
                </div>
              ) : (
                <div className={styles.reviewSection}>
                  <textarea
                    className={styles.reviewInput}
                    placeholder={user ? "Bu albüm hakkında düşüncelerin..." : "Yorum yazmak için giriş yap"}
                    value={reviewText}
                    onChange={(e) => setReviewText(e.target.value)}
                    rows={3}
                    disabled={!user}
                  />

                  {submitError && (
                    <p className={styles.errorText}>{submitError}</p>
                  )}

                  <div className={styles.reviewActions}>
                    <button
                      className={styles.submitBtn}
                      onClick={handleSubmitReview}
                      disabled={submitting || (userRating === 0 && !reviewText.trim())}
                    >
                      {submitting ? "Gönderiliyor..." : user ? "Yorum Yap" : "Giriş Yap & Yorum Yap"}
                    </button>
                    {userRating > 0 && (
                      <button
                        className={styles.clearBtn}
                        onClick={() => { setUserRating(0); setReviewText(""); }}
                      >
                        Temizle
                      </button>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* MusicBrainz link */}
            <a
              href={`https://musicbrainz.org/release-group/${mbid}`}
              target="_blank"
              rel="noopener noreferrer"
              className={styles.mbLink}
            >
              MusicBrainz&apos;de Aç ↗
            </a>
          </div>
        </section>

        {/* Track Listing */}
        {allTracks.length > 0 && (
          <section className={styles.tracklist}>
            <h2 className={styles.sectionTitle}>Şarkılar</h2>
            <div className={styles.tracklistTable}>
              {allTracks.map((track, i) => (
                <div key={i} className={styles.trackRow}>
                  <span className={styles.trackNum}>{track.number}</span>
                  <span className={styles.trackName}>{track.title}</span>
                  <span className={styles.trackDuration}>
                    {track.length ? formatDuration(track.length) : track.recording?.length ? formatDuration(track.recording.length) : "—"}
                  </span>
                </div>
              ))}
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
