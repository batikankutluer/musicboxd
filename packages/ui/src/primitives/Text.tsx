"use client";

import { Text as RNText } from "react-native-web";

type TextVariant = "h1" | "h2" | "h3" | "body" | "caption" | "label";

interface TextProps {
  variant?: TextVariant;
  children: React.ReactNode;
  style?: React.CSSProperties;
  className?: string;
}

const variantStyles: Record<TextVariant, React.CSSProperties> = {
  h1: {
    fontFamily: "'Outfit', sans-serif",
    fontSize: 48,
    fontWeight: "800",
    lineHeight: 1.1,
    letterSpacing: -1.5,
  },
  h2: {
    fontFamily: "'Outfit', sans-serif",
    fontSize: 30,
    fontWeight: "700",
    lineHeight: 1.2,
    letterSpacing: -0.5,
  },
  h3: {
    fontFamily: "'Outfit', sans-serif",
    fontSize: 20,
    fontWeight: "600",
    lineHeight: 1.3,
  },
  body: {
    fontFamily: "'Inter', sans-serif",
    fontSize: 16,
    fontWeight: "400",
    lineHeight: 1.6,
  },
  caption: {
    fontFamily: "'Inter', sans-serif",
    fontSize: 14,
    fontWeight: "400",
    lineHeight: 1.5,
    color: "#8B949E",
  },
  label: {
    fontFamily: "'Inter', sans-serif",
    fontSize: 12,
    fontWeight: "500",
    lineHeight: 1.4,
    color: "#8B949E",
    letterSpacing: 0.5,
    textTransform: "uppercase" as const,
  },
};

export function Text({ variant = "body", children, style, ...props }: TextProps) {
  return (
    <RNText style={[variantStyles[variant], style]} {...props}>
      {children}
    </RNText>
  );
}
