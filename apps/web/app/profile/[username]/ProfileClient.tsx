"use client";

import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";
import styles from "./profile.module.css";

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
  const memberSince = new Date(profile.created_at).toLocaleDateString("tr-TR", {
    year: "numeric",
    month: "long",
  });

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
                <span className={styles.statNumber}>{profile.reviews_count}</span>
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
          <div>
            {reviews.map((review) => (
              <div key={review.id} style={{ padding: "16px 0", borderBottom: "1px solid var(--border-light)" }}>
                {review.rating && <span>⭐ {review.rating}</span>}
                {review.content && <p style={{ color: "var(--text-secondary)", marginTop: 4 }}>{review.content}</p>}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
