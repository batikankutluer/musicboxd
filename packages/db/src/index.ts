/**
 * Musicboxd Database Schema
 *
 * This defines all database tables. Designed for Supabase (PostgreSQL).
 * Currently exported as TypeScript types — will be migrated to Drizzle ORM
 * when Supabase project is created.
 */

// ═══════════════════════════════════════════════
// MUSIC DATA (cached from MusicBrainz — like Letterboxd caches from TMDB)
// ═══════════════════════════════════════════════

export interface Artist {
  id: string; // UUID
  mbid: string; // MusicBrainz ID
  name: string;
  sortName: string | null;
  type: string | null; // Person, Group
  country: string | null;
  disambiguation: string | null;
  imageUrl: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface Album {
  id: string;
  mbid: string; // MusicBrainz Release Group ID
  title: string;
  artistId: string | null;
  artistName: string; // Denormalized for speed
  primaryType: string | null; // Album, EP, Single
  coverArtUrl: string | null;
  releaseDate: string | null;
  tags: string[] | null;
  totalTracks: number | null;
  averageRating: number;
  totalRatings: number;
  totalReviews: number;
  mbData: Record<string, unknown> | null; // Raw MusicBrainz cache
  createdAt: string;
  updatedAt: string;
}

export interface Track {
  id: string;
  mbid: string | null;
  title: string;
  albumId: string;
  artistName: string;
  trackNumber: number;
  discNumber: number;
  durationMs: number | null;
  createdAt: string;
}

// ═══════════════════════════════════════════════
// USER DATA (our own — like Letterboxd's own data)
// ═══════════════════════════════════════════════

export interface User {
  id: string; // Supabase Auth UID
  username: string;
  displayName: string | null;
  email: string;
  avatarUrl: string | null;
  bio: string | null;
  favoriteAlbums: string[] | null; // MBIDs — "Top 4"
  followersCount: number;
  followingCount: number;
  reviewsCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface Review {
  id: string;
  userId: string;
  albumId: string | null;
  trackId: string | null;
  rating: number; // 0.5 - 5.0
  content: string | null;
  listenDate: string | null;
  isRelisten: boolean;
  likesCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface Follow {
  followerId: string;
  followingId: string;
  createdAt: string;
}

export interface ReviewLike {
  userId: string;
  reviewId: string;
  createdAt: string;
}

export interface List {
  id: string;
  userId: string;
  title: string;
  description: string | null;
  isPublic: boolean;
  isRanked: boolean;
  likesCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface ListItem {
  listId: string;
  albumId: string;
  position: number;
  note: string | null;
}

// ═══════════════════════════════════════════════
// SQL for Supabase (copy-paste into SQL editor)
// ═══════════════════════════════════════════════

export const SCHEMA_SQL = `
-- Music data (MusicBrainz cache)
CREATE TABLE IF NOT EXISTS artists (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  mbid VARCHAR(36) UNIQUE NOT NULL,
  name VARCHAR(500) NOT NULL,
  sort_name VARCHAR(500),
  type VARCHAR(50),
  country VARCHAR(10),
  disambiguation TEXT,
  image_url TEXT,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE IF NOT EXISTS albums (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  mbid VARCHAR(36) UNIQUE NOT NULL,
  title VARCHAR(500) NOT NULL,
  artist_id UUID REFERENCES artists(id),
  artist_name VARCHAR(500) NOT NULL,
  primary_type VARCHAR(50),
  cover_art_url TEXT,
  release_date DATE,
  tags JSONB DEFAULT '[]',
  total_tracks INT,
  average_rating DECIMAL(3,2) DEFAULT 0,
  total_ratings INT DEFAULT 0,
  total_reviews INT DEFAULT 0,
  mb_data JSONB,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE IF NOT EXISTS tracks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  mbid VARCHAR(36),
  title VARCHAR(500) NOT NULL,
  album_id UUID REFERENCES albums(id) ON DELETE CASCADE,
  artist_name VARCHAR(500),
  track_number INT NOT NULL,
  disc_number INT DEFAULT 1,
  duration_ms INT,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- User data
CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY,
  username VARCHAR(30) UNIQUE NOT NULL,
  display_name VARCHAR(100),
  email VARCHAR(255) UNIQUE NOT NULL,
  avatar_url TEXT,
  bio TEXT,
  favorite_albums JSONB DEFAULT '[]',
  followers_count INT DEFAULT 0,
  following_count INT DEFAULT 0,
  reviews_count INT DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE IF NOT EXISTS reviews (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE NOT NULL,
  album_id UUID REFERENCES albums(id),
  track_id UUID REFERENCES tracks(id),
  rating DECIMAL(2,1) CHECK (rating >= 0.5 AND rating <= 5.0),
  content TEXT,
  listen_date DATE,
  is_relisten BOOLEAN DEFAULT false,
  likes_count INT DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(user_id, album_id)
);

CREATE TABLE IF NOT EXISTS follows (
  follower_id UUID REFERENCES users(id) ON DELETE CASCADE,
  following_id UUID REFERENCES users(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT now(),
  PRIMARY KEY (follower_id, following_id),
  CHECK (follower_id != following_id)
);

CREATE TABLE IF NOT EXISTS review_likes (
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  review_id UUID REFERENCES reviews(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT now(),
  PRIMARY KEY (user_id, review_id)
);

CREATE TABLE IF NOT EXISTS lists (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE NOT NULL,
  title VARCHAR(200) NOT NULL,
  description TEXT,
  is_public BOOLEAN DEFAULT true,
  is_ranked BOOLEAN DEFAULT false,
  likes_count INT DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE IF NOT EXISTS list_items (
  list_id UUID REFERENCES lists(id) ON DELETE CASCADE,
  album_id UUID REFERENCES albums(id),
  position INT NOT NULL,
  note TEXT,
  PRIMARY KEY (list_id, album_id)
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_albums_artist_id ON albums(artist_id);
CREATE INDEX IF NOT EXISTS idx_albums_mbid ON albums(mbid);
CREATE INDEX IF NOT EXISTS idx_artists_mbid ON artists(mbid);
CREATE INDEX IF NOT EXISTS idx_reviews_album_id ON reviews(album_id);
CREATE INDEX IF NOT EXISTS idx_reviews_user_id ON reviews(user_id);
CREATE INDEX IF NOT EXISTS idx_tracks_album_id ON tracks(album_id);
CREATE INDEX IF NOT EXISTS idx_follows_following ON follows(following_id);
`;
