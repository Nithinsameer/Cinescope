import "../global.css";
import * as Sentry from "@sentry/react-native";
import { ClerkProvider, useAuth } from "@clerk/clerk-expo";
import { Stack } from "expo-router";
import { useFonts } from "expo-font";
import { DMSerifDisplay_400Regular } from "@expo-google-fonts/dm-serif-display";
import { Manrope_400Regular, Manrope_600SemiBold } from "@expo-google-fonts/manrope";
import { JetBrainsMono_400Regular } from "@expo-google-fonts/jetbrains-mono";
import { ActivityIndicator, Text, View } from "react-native";
import { ConvexProviderWithClerk } from "convex/react-clerk";
import { convexClient } from "@/lib/convexClient";
import { tokenCache } from "@/lib/tokenCache";

const clerkPublishableKey = process.env.EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY || "";

if (process.env.EXPO_PUBLIC_SENTRY_DSN) {
  Sentry.init({
    dsn: process.env.EXPO_PUBLIC_SENTRY_DSN,
    tracesSampleRate: 0.2,
  });
}

function ConvexClerkBoundary({ children }: { children: React.ReactNode }) {
  const auth = useAuth();
  return <ConvexProviderWithClerk client={convexClient} useAuth={() => auth}>{children}</ConvexProviderWithClerk>;
}

function AppShell() {
  const [loaded] = useFonts({
    DMSerifDisplay_400Regular,
    Manrope_400Regular,
    Manrope_600SemiBold,
    JetBrainsMono_400Regular,
  });

  if (!loaded) {
    return (
      <View className="flex-1 items-center justify-center bg-cinescope-bg">
        <ActivityIndicator color="#F59E0B" />
      </View>
    );
  }

  if (!clerkPublishableKey) {
    return (
      <View className="flex-1 items-center justify-center bg-cinescope-bg px-6">
        <Text className="text-white text-lg font-display mb-2">Missing Clerk key</Text>
        <Text className="text-cinescope-muted text-center">Set EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY in mobile/.env.</Text>
      </View>
    );
  }

  return (
    <ClerkProvider tokenCache={tokenCache} publishableKey={clerkPublishableKey}>
      <ConvexClerkBoundary>
        <Stack screenOptions={{ headerShown: false }} />
      </ConvexClerkBoundary>
    </ClerkProvider>
  );
}

export default Sentry.wrap(AppShell);
