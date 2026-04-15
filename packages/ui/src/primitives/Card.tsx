"use client";

import { View } from "react-native-web";

interface CardProps {
  children: React.ReactNode;
  style?: React.CSSProperties;
  hover?: boolean;
}

export function Card({ children, style, hover = true }: CardProps) {
  return (
    <View
      style={[
        {
          backgroundColor: "rgba(255,255,255,0.04)",
          borderWidth: 1,
          borderStyle: "solid",
          borderColor: "rgba(255,255,255,0.06)",
          borderRadius: 12,
          padding: 16,
          transition: hover
            ? "all 250ms cubic-bezier(0.4, 0, 0.2, 1)"
            : undefined,
        } as React.CSSProperties,
        style,
      ]}
    >
      {children}
    </View>
  );
}
