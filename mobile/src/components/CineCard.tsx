import { PropsWithChildren } from "react";
import { View } from "react-native";

export function CineCard({ children }: PropsWithChildren) {
  return <View className="bg-cinescope-card border border-cinescope-border rounded-sm p-4">{children}</View>;
}
