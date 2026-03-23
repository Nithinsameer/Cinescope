import "../global.css";
import * as Sentry from "@sentry/react-native";
import { ClerkProvider, useAuth } from "@clerk/clerk-expo";
import { Stack } from "expo-router";
import { useFonts } from "expo-font";
import { DMSerifDisplay_400Regular } from "@expo-google-fonts/dm-serif-display";
import { Manrope_400Regular, Manrope_600SemiBold } from "@expo-google-fonts/manrope";
import { JetBrainsMono_400Regular } from "@expo-google-fonts/jetbrains-mono";
import { ActivityIndicator, StyleSheet, Text, View } from "react-native";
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
      <View style={styles.centered}>
        <ActivityIndicator color="#F59E0B" />
        <Text style={styles.caption}>Loading fonts...</Text>
      </View>
    );
  }

  if (!clerkPublishableKey) {
    return (
      <View style={styles.centeredWithPadding}>
        <Text style={styles.title}>Missing Clerk key</Text>
        <Text style={styles.caption}>Set EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY in mobile/.env.</Text>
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

const WrappedApp = process.env.EXPO_PUBLIC_SENTRY_DSN ? Sentry.wrap(AppShell) : AppShell;
export default WrappedApp;

const styles = StyleSheet.create({
  centered: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#0a0a0a",
    gap: 12,
  },
  centeredWithPadding: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#0a0a0a",
    paddingHorizontal: 24,
    gap: 8,
  },
  title: {
    color: "#ffffff",
    fontSize: 18,
    fontWeight: "600",
  },
  caption: {
    color: "#A1A1AA",
    textAlign: "center",
    fontSize: 14,
  },
});
