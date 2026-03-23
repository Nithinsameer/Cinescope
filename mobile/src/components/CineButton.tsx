import { Pressable, StyleSheet, Text, ViewStyle } from "react-native";

type Props = {
  label: string;
  onPress: () => void;
  variant?: "primary" | "outline" | "ghost";
  disabled?: boolean;
  style?: ViewStyle;
};

export function CineButton({ label, onPress, variant = "primary", disabled, style }: Props) {
  const containerStyles = [
    styles.base,
    variant === "primary" ? styles.primary : variant === "outline" ? styles.outline : styles.ghost,
    disabled ? styles.disabled : null,
    style,
  ];
  const textStyles = [styles.label, variant === "primary" ? styles.primaryText : styles.secondaryText];

  return (
    <Pressable onPress={onPress} disabled={disabled} style={containerStyles}>
      <Text style={textStyles}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    borderRadius: 4,
    paddingVertical: 12,
    paddingHorizontal: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  primary: {
    backgroundColor: "#F59E0B",
  },
  outline: {
    backgroundColor: "transparent",
    borderWidth: 1,
    borderColor: "#F59E0B",
  },
  ghost: {
    backgroundColor: "#121212",
  },
  disabled: {
    opacity: 0.6,
  },
  label: {
    fontSize: 16,
    fontWeight: "600",
  },
  primaryText: {
    color: "#000000",
  },
  secondaryText: {
    color: "#F59E0B",
  },
});
