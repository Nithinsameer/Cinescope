import { Pressable, Text, ViewStyle } from "react-native";

type Props = {
  label: string;
  onPress: () => void;
  variant?: "primary" | "outline" | "ghost";
  disabled?: boolean;
  style?: ViewStyle;
};

export function CineButton({ label, onPress, variant = "primary", disabled, style }: Props) {
  const base = "rounded-sm py-3 px-4 items-center justify-center";
  const variantClass =
    variant === "primary"
      ? "bg-cinescope-amber"
      : variant === "outline"
        ? "bg-transparent border border-cinescope-amber"
        : "bg-cinescope-card";
  const textClass = variant === "primary" ? "text-black" : "text-cinescope-amber";

  return (
    <Pressable onPress={onPress} disabled={disabled} className={`${base} ${variantClass} ${disabled ? "opacity-60" : "opacity-100"}`} style={style}>
      <Text className={`font-body text-base ${textClass}`}>{label}</Text>
    </Pressable>
  );
}
