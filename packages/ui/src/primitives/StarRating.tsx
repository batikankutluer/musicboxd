"use client";

import { useState } from "react";
import { View, Pressable, Text } from "react-native-web";

interface StarRatingProps {
  rating?: number;
  maxStars?: number;
  size?: number;
  interactive?: boolean;
  onChange?: (rating: number) => void;
}

export function StarRating({
  rating = 0,
  maxStars = 5,
  size = 20,
  interactive = false,
  onChange,
}: StarRatingProps) {
  const [hovered, setHovered] = useState<number | null>(null);
  const displayRating = hovered ?? rating;

  const handlePress = (starIndex: number) => {
    if (!interactive) return;
    const newRating = starIndex + 0.5;
    onChange?.(newRating === rating ? 0 : newRating);
  };

  return (
    <View style={{ flexDirection: "row", gap: 2 }}>
      {Array.from({ length: maxStars }, (_, i) => {
        const fillPercent =
          displayRating >= i + 1
            ? 100
            : displayRating >= i + 0.5
              ? 50
              : 0;

        return (
          <Pressable
            key={i}
            onPress={() => handlePress(i + 1)}
            onHoverIn={() => interactive && setHovered(i + 1)}
            onHoverOut={() => interactive && setHovered(null)}
            style={{
              cursor: interactive ? "pointer" : "default",
              position: "relative",
              width: size,
              height: size,
            }}
          >
            {/* Empty star */}
            <Text
              style={{
                fontSize: size,
                lineHeight: size,
                color: "#30363D",
                position: "absolute",
              }}
            >
              ★
            </Text>
            {/* Filled star (clipped) */}
            <View
              style={{
                position: "absolute",
                overflow: "hidden",
                width: `${fillPercent}%`,
                height: size,
              }}
            >
              <Text
                style={{
                  fontSize: size,
                  lineHeight: size,
                  color: "#FFD700",
                  width: size,
                }}
              >
                ★
              </Text>
            </View>
          </Pressable>
        );
      })}
    </View>
  );
}
