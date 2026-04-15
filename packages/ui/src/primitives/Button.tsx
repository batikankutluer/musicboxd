"use client";

import { Pressable, Text } from "react-native-web";

type ButtonVariant = "primary" | "secondary" | "ghost";

interface ButtonProps {
  variant?: ButtonVariant;
  children: React.ReactNode;
  onPress?: () => void;
  disabled?: boolean;
  style?: React.CSSProperties;
}

export function Button({
  variant = "primary",
  children,
  onPress,
  disabled,
  style,
}: ButtonProps) {
  const baseStyle: React.CSSProperties = {
    paddingTop: 12,
    paddingBottom: 12,
    paddingLeft: 24,
    paddingRight: 24,
    borderRadius: 9999,
    fontFamily: "'Inter', sans-serif",
    fontWeight: "600",
    fontSize: 14,
    textAlign: "center",
    cursor: disabled ? "not-allowed" : "pointer",
    opacity: disabled ? 0.5 : 1,
    transition: "all 150ms cubic-bezier(0.4, 0, 0.2, 1)",
  };

  const variantStyles: Record<ButtonVariant, React.CSSProperties> = {
    primary: {
      background: "linear-gradient(135deg, #E040FB 0%, #FF6B6B 100%)",
      color: "#ffffff",
    },
    secondary: {
      background: "rgba(255,255,255,0.04)",
      color: "#F0F6FC",
      borderWidth: 1,
      borderStyle: "solid",
      borderColor: "#30363D",
    },
    ghost: {
      background: "transparent",
      color: "#8B949E",
    },
  };

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      style={[baseStyle, variantStyles[variant], style]}
    >
      <Text
        style={{
          color: variantStyles[variant].color,
          fontWeight: "600",
          fontSize: 14,
          textAlign: "center",
        }}
      >
        {children}
      </Text>
    </Pressable>
  );
}
