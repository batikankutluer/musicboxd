import styles from "./page.module.css";
import { createClient } from "@/lib/supabase/server";

export default async function Home() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  // Get profile if logged in
  let profile = null;
  if (user) {
    const { data } = await supabase
      .from("profiles")
      .select("username, display_name, avatar_url")
      .eq("id", user.id)
      .single();
    profile = data;
  }

  return (
    <div className={styles.page}>
      {/* Hero Section */}
      <nav className={styles.nav}>
        <div className={styles.navContent}>
          <div className={styles.logo}>
            <span className={styles.logoIcon}>🎵</span>
            <span className={styles.logoText}>musicboxd</span>
          </div>
          <div className={styles.navLinks}>
            <a href="/search" className={styles.navLink}>Keşfet</a>
            {user && profile ? (
              <a href={`/profile/${profile.username}`} className={styles.navUser}>
                {profile.avatar_url ? (
                  <img src={profile.avatar_url} alt="" className={styles.navAvatarImg} />
                ) : (
                  <span className={styles.navAvatar}>
                    {profile.display_name?.[0]?.toUpperCase() || "U"}
                  </span>
                )}
                <span className={styles.navUsername}>@{profile.username}</span>
              </a>
            ) : (
              <a href="/login" className={styles.navLinkButton}>Giriş Yap</a>
            )}
          </div>
        </div>
      </nav>

      <main className={styles.hero}>
        <div className={styles.heroGlow} />
        <div className={styles.heroContent}>
          <h1 className={styles.heroTitle}>
            Müziğini <span className="gradient-text">Keşfet</span>,{" "}
            <span className="gradient-text">Puanla</span>,{" "}
            <span className="gradient-text">Paylaş</span>.
          </h1>
          <p className={styles.heroSubtitle}>
            Albümleri ve şarkıları puanla, yorumlarını yaz, listeler oluştur
            ve arkadaşlarının ne dinlediğini keşfet.
          </p>
          <div className={styles.heroCTA}>
            <a href="/register" className={styles.ctaPrimary}>
              Hemen Başla — Ücretsiz
            </a>
            <a href="/search" className={styles.ctaSecondary}>
              Albümleri Keşfet
            </a>
          </div>

          {/* Stats */}
          <div className={styles.stats}>
            <div className={styles.stat}>
              <span className={styles.statNumber}>5.4M+</span>
              <span className={styles.statLabel}>Albüm</span>
            </div>
            <div className={styles.stat}>
              <span className={styles.statNumber}>2.8M+</span>
              <span className={styles.statLabel}>Sanatçı</span>
            </div>
            <div className={styles.stat}>
              <span className={styles.statNumber}>38M+</span>
              <span className={styles.statLabel}>Şarkı</span>
            </div>
          </div>
        </div>

        {/* Floating Album Covers */}
        <div className={styles.albumShowcase}>
          {[
            { title: "OK Computer", artist: "Radiohead", color: "#4ECDC4" },
            { title: "Blonde", artist: "Frank Ocean", color: "#FF6B6B" },
            { title: "DAMN.", artist: "Kendrick Lamar", color: "#E040FB" },
            { title: "In Rainbows", artist: "Radiohead", color: "#FFD700" },
            { title: "Melodrama", artist: "Lorde", color: "#7C4DFF" },
          ].map((album, i) => (
            <div
              key={i}
              className={styles.showcaseAlbum}
              style={{
                animationDelay: `${i * 0.15}s`,
                background: `linear-gradient(135deg, ${album.color}30, ${album.color}10)`,
                borderColor: `${album.color}30`,
              }}
            >
              <div
                className={styles.albumPlaceholder}
                style={{ background: `linear-gradient(135deg, ${album.color}60, ${album.color}20)` }}
              />
              <span className={styles.showcaseTitle}>{album.title}</span>
              <span className={styles.showcaseArtist}>{album.artist}</span>
              <div className={styles.showcaseStars}>★★★★½</div>
            </div>
          ))}
        </div>
      </main>

      {/* Features */}
      <section className={styles.features}>
        <div className={styles.featuresGrid}>
          <div className={styles.featureCard}>
            <div className={styles.featureIcon}>⭐</div>
            <h3 className={styles.featureTitle}>Puanla</h3>
            <p className={styles.featureDesc}>
              Albümleri ve şarkıları 0.5&apos;ten 5&apos;e kadar puanla, müzik zevkini göster.
            </p>
          </div>
          <div className={styles.featureCard}>
            <div className={styles.featureIcon}>✍️</div>
            <h3 className={styles.featureTitle}>Yorum Yaz</h3>
            <p className={styles.featureDesc}>
              Düşüncelerini paylaş, toplulukla tartış, yeni bakış açıları keşfet.
            </p>
          </div>
          <div className={styles.featureCard}>
            <div className={styles.featureIcon}>📋</div>
            <h3 className={styles.featureTitle}>Liste Oluştur</h3>
            <p className={styles.featureDesc}>
              &quot;En İyi 90&apos;lar Rock&quot;, &quot;Yağmurlu Günler İçin&quot; — hayalindeki listeyi yap.
            </p>
          </div>
          <div className={styles.featureCard}>
            <div className={styles.featureIcon}>👥</div>
            <h3 className={styles.featureTitle}>Takip Et</h3>
            <p className={styles.featureDesc}>
              Arkadaşlarını takip et, ne dinlediklerini gör, birlikte keşfet.
            </p>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className={styles.footer}>
        <div className={styles.footerContent}>
          <span className={styles.footerLogo}>🎵 musicboxd</span>
          <span className={styles.footerText}>
            Müzik verisi <a href="https://musicbrainz.org" target="_blank" rel="noopener noreferrer">MusicBrainz</a> tarafından sağlanmaktadır.
          </span>
        </div>
      </footer>
    </div>
  );
}
