"use client";

import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";
import styles from "./profile.module.css";

interface Album {
  id: string;
  mbid: string;
  title: string;
  artist_name: string;
  cover_art_url: string | null;
  primary_type: string | null;
}

interface Profile {
  id: string;
  username: string;
  display_name: string | null;
  avatar_url: string | null;
  bio: string | null;
  followers_count: number;
  following_count: number;
  reviews_count: number;
  created_at: string;
}

interface Review {
  id: string;
  rating: number | null;
  content: string | null;
  created_at: string;
  listen_date: string | null;
  albums: Album | null;
}

function StarDisplay({ rating }: { rating: number }) {
  const full = Math.floor(rating);
  const half = rating % 1 >= 0.5;
  return (
    <span className={styles.stars}>
      {"★".repeat(full)}
      {half && "½"}
    </span>
  );
}

export default function ProfileClient({
  profile,
  isOwner,
  reviews,
}: {
  profile: Profile;
  isOwner: boolean;
  reviews: Review[];
}) {
  const router = useRouter();
  const supabase = createClient();

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.push("/");
    router.refresh();
  };

  const initial = profile.display_name?.[0]?.toUpperCase() || profile.username[0].toUpperCase();

  return (
    <div className={styles.profilePage}>
      {/* Nav */}
      <nav className={styles.nav}>
        <div className={styles.navContent}>
          <a href="/" className={styles.logo}>
            <span className={styles.logoIcon}>🎵</span>
            <span className={styles.logoText}>musicboxd</span>
          </a>
          <div className={styles.navLinks}>
            <a href="/search" className={styles.navLink}>Keşfet</a>
          </div>
        </div>
      </nav>

      {/* Profile Header */}
      <header className={styles.header}>
        <div className={styles.headerContent}>
          {profile.avatar_url ? (
            <img src={profile.avatar_url} alt={profile.display_name || profile.username} className={styles.avatarImage} />
          ) : (
            <div className={styles.avatar}>{initial}</div>
          )}

          <div className={styles.info}>
            <h1 className={styles.displayName}>
              {profile.display_name || profile.username}
            </h1>
            <p className={styles.username}>@{profile.username}</p>

            {profile.bio && <p className={styles.bio}>{profile.bio}</p>}

            <div className={styles.stats}>
              <div className={styles.stat}>
                <span className={styles.statNumber}>{reviews.length}</span>
                <span className={styles.statLabel}>Yorum</span>
              </div>
              <div className={styles.stat}>
                <span className={styles.statNumber}>{profile.followers_count}</span>
                <span className={styles.statLabel}>Takipçi</span>
              </div>
              <div className={styles.stat}>
                <span className={styles.statNumber}>{profile.following_count}</span>
                <span className={styles.statLabel}>Takip</span>
              </div>
            </div>
          </div>

          {isOwner && (
            <div className={styles.actions}>
              <button className={styles.editBtn}>Profili Düzenle</button>
              <button className={styles.logoutBtn} onClick={handleLogout}>
                Çıkış
              </button>
            </div>
          )}
        </div>
      </header>

      {/* Content */}
      <div className={styles.content}>
        <div className={styles.tabs}>
          <button className={styles.tabActive}>Yorumlar</button>
          <button className={styles.tab}>Listeler</button>
          <button className={styles.tab}>Beğenilenler</button>
        </div>

        {reviews.length === 0 ? (
          <div className={styles.emptyState}>
            <span className={styles.emptyIcon}>📝</span>
            <h3 className={styles.emptyTitle}>Henüz yorum yok</h3>
            <p className={styles.emptyText}>
              {isOwner
                ? "Albüm sayfalarından ilk yorumunu yaz!"
                : `${profile.display_name || profile.username} henüz yorum yazmamış.`}
            </p>
          </div>
        ) : (
          <div className={styles.reviewList}>
            {reviews.map((review) => (
              <a
                key={review.id}
                href={review.albums ? `/album/${review.albums.mbid}` : "#"}
                className={styles.reviewCard}
              >
                {/* Album Cover */}
                <div className={styles.reviewCover}>
                  {review.albums?.cover_art_url ? (
                    <img
                      src={review.albums.cover_art_url}
                      alt={review.albums.title}
                      className={styles.reviewCoverImg}
                      onError={(e) => {
                        (e.target as HTMLImageElement).style.display = "none";
                      }}
                    />
                  ) : (
                    <div className={styles.reviewCoverFallback}>🎵</div>
                  )}
                </div>

                {/* Review Content */}
                <div className={styles.reviewInfo}>
                  <div className={styles.reviewHeader}>
                    <h3 className={styles.reviewAlbumTitle}>
                      {review.albums?.title || "Bilinmeyen Albüm"}
                    </h3>
                    {review.rating && <StarDisplay rating={review.rating} />}
                  </div>
                  <p className={styles.reviewArtist}>
                    {review.albums?.artist_name || "Bilinmeyen Sanatçı"}
                    {review.listen_date && (
                      <span className={styles.reviewDate}>
                        {" · "}
                        {new Date(review.listen_date).toLocaleDateString("tr-TR", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                        })}
                      </span>
                    )}
                  </p>
                  {review.content && (
                    <p className={styles.reviewContent}>{review.content}</p>
                  )}
                </div>
              </a>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
