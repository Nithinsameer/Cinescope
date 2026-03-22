import { PropsWithChildren } from "react";
import { SafeAreaView, ScrollView, View, Text } from "react-native";

type Props = PropsWithChildren<{
  title?: string;
  subtitle?: string;
}>;

export function CineScreen({ title, subtitle, children }: Props) {
  return (
    <SafeAreaView className="flex-1 bg-cinescope-bg">
      <ScrollView className="flex-1 px-5" contentContainerStyle={{ paddingBottom: 40 }}>
        {(title || subtitle) && (
          <View className="pt-4 pb-6">
            {subtitle ? <Text className="text-cinescope-amber uppercase text-xs tracking-[2px] mb-2">{subtitle}</Text> : null}
            {title ? <Text className="text-white text-4xl leading-tight font-display">{title}</Text> : null}
          </View>
        )}
        {children}
      </ScrollView>
    </SafeAreaView>
  );
}
