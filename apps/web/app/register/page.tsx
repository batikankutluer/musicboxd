"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import styles from "../auth.module.css";

export default function RegisterPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [username, setUsername] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const supabase = createClient();

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    // Validate username
    if (!/^[a-zA-Z0-9_]{3,20}$/.test(username)) {
      setError("Kullanıcı adı 3-20 karakter, sadece harf, rakam ve _ olmalı");
      setLoading(false);
      return;
    }

    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          username,
          display_name: displayName || username,
        },
        emailRedirectTo: `${window.location.origin}/auth/callback`,
      },
    });

    if (error) {
      setError(error.message);
      setLoading(false);
    } else if (data.session) {
      // Email confirmation disabled — user is auto-confirmed, redirect to home
      window.location.href = "/";
    } else {
      // Email confirmation required — show check-email screen
      setSuccess(true);
    }
  };

  const handleOAuth = async (provider: "google" | "github") => {
    setLoading(true);
    setError(null);

    const { error } = await supabase.auth.signInWithOAuth({
      provider,
      options: {
        redirectTo: `${window.location.origin}/auth/callback`,
      },
    });

    if (error) {
      setError(error.message);
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className={styles.page}>
        <div className={styles.container}>
          <div className={styles.successCard}>
            <span className={styles.successIcon}>📧</span>
            <h2 className={styles.title}>Email&apos;ini Kontrol Et!</h2>
            <p className={styles.subtitle}>
              <strong>{email}</strong> adresine bir doğrulama linki gönderdik.
              Linke tıklayarak hesabını aktifleştir.
            </p>
            <a href="/login" className={styles.backLink}>← Giriş sayfasına dön</a>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.page}>
      <div className={styles.container}>
        {/* Logo */}
        <a href="/" className={styles.logo}>
          <span className={styles.logoIcon}>🎵</span>
          <span className={styles.logoText}>musicboxd</span>
        </a>

        <h1 className={styles.title}>Aramıza Katıl</h1>
        <p className={styles.subtitle}>Müzik deneyimini bir üst seviyeye taşı</p>

        {/* OAuth Buttons */}
        <div className={styles.oauthRow}>
          <button
            className={styles.oauthBtn}
            onClick={() => handleOAuth("google")}
            disabled={loading}
          >
            <svg viewBox="0 0 24 24" className={styles.oauthIcon}>
              <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" />
              <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
              <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
              <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
            </svg>
            Google ile Kayıt
          </button>
          <button
            className={styles.oauthBtn}
            onClick={() => handleOAuth("github")}
            disabled={loading}
          >
            <svg viewBox="0 0 24 24" className={styles.oauthIcon} fill="currentColor">
              <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0 0 24 12c0-6.63-5.37-12-12-12z" />
            </svg>
            GitHub ile Kayıt
          </button>
        </div>

        <div className={styles.divider}>
          <span className={styles.dividerText}>veya email ile</span>
        </div>

        {/* Error */}
        {error && <div className={styles.error}>{error}</div>}

        {/* Register Form */}
        <form onSubmit={handleRegister} className={styles.form}>
          <div className={styles.inputRow}>
            <div className={styles.inputGroup}>
              <label className={styles.label}>Kullanıcı Adı</label>
              <div className={styles.inputWithPrefix}>
                <span className={styles.inputPrefix}>@</span>
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, ""))}
                  placeholder="muziktutkunu"
                  className={styles.inputPrefixed}
                  required
                  maxLength={20}
                  minLength={3}
                  autoComplete="username"
                />
              </div>
            </div>

            <div className={styles.inputGroup}>
              <label className={styles.label}>Görünen İsim</label>
              <input
                type="text"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                placeholder="Müzik Tutkunu"
                className={styles.input}
                maxLength={50}
              />
            </div>
          </div>

          <div className={styles.inputGroup}>
            <label className={styles.label}>Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="sen@email.com"
              className={styles.input}
              required
              autoComplete="email"
            />
          </div>

          <div className={styles.inputGroup}>
            <label className={styles.label}>Şifre</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="En az 6 karakter"
              className={styles.input}
              required
              autoComplete="new-password"
              minLength={6}
            />
          </div>

          <button type="submit" className={styles.submitBtn} disabled={loading}>
            {loading ? "Hesap oluşturuluyor..." : "Hesap Oluştur"}
          </button>
        </form>

        <p className={styles.switchText}>
          Zaten hesabın var mı?{" "}
          <a href="/login" className={styles.switchLink}>Giriş Yap</a>
        </p>
      </div>
    </div>
  );
}
