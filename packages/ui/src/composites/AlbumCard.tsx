"use client";

import { View, Text, Image, Pressable } from "react-native-web";
import { StarRating } from "../primitives/StarRating";

interface AlbumCardProps {
  title: string;
  artist: string;
  coverArtUrl?: string | null;
  rating?: number;
  totalRatings?: number;
  mbid: string;
  onPress?: () => void;
}

export function AlbumCard({
  title,
  artist,
  coverArtUrl,
  rating = 0,
  totalRatings = 0,
  onPress,
}: AlbumCardProps) {
  return (
    <Pressable
      onPress={onPress}
      style={
        {
          width: "100%",
          cursor: "pointer",
          transition: "transform 250ms cubic-bezier(0.4, 0, 0.2, 1)",
        } as React.CSSProperties
      }
    >
      {/* Cover Art */}
      <View
        style={{
          width: "100%",
          aspectRatio: 1,
          borderRadius: 8,
          overflow: "hidden",
          backgroundColor: "#21262D",
          marginBottom: 8,
        }}
      >
        {coverArtUrl ? (
          <Image
            source={{ uri: coverArtUrl }}
            style={{ width: "100%", height: "100%" }}
            resizeMode="cover"
          />
        ) : (
          <View
            style={{
              width: "100%",
              height: "100%",
              alignItems: "center",
              justifyContent: "center",
              background: "linear-gradient(135deg, #21262D, #30363D)",
            } as React.CSSProperties}
          >
            <Text style={{ fontSize: 32 }}>🎵</Text>
          </View>
        )}
      </View>

      {/* Title */}
      <Text
        style={{
          fontFamily: "'Inter', sans-serif",
          fontSize: 13,
          fontWeight: "600",
          color: "#F0F6FC",
          marginBottom: 2,
        }}
        numberOfLines={1}
      >
        {title}
      </Text>

      {/* Artist */}
      <Text
        style={{
          fontFamily: "'Inter', sans-serif",
          fontSize: 12,
          color: "#8B949E",
          marginBottom: 4,
        }}
        numberOfLines={1}
      >
        {artist}
      </Text>

      {/* Rating */}
      <View style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
        <StarRating rating={rating} size={12} />
        {totalRatings > 0 && (
          <Text
            style={{
              fontSize: 11,
              color: "#484F58",
              fontFamily: "'Inter', sans-serif",
            }}
          >
            {totalRatings}
          </Text>
        )}
      </View>
    </Pressable>
  );
}
