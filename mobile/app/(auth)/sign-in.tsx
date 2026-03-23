import * as WebBrowser from "expo-web-browser";
import { useOAuth } from "@clerk/clerk-expo";
import { router } from "expo-router";
import { StyleSheet, Text, View } from "react-native";
import { CineButton } from "@/components/CineButton";
import { CineScreen } from "@/components/CineScreen";

WebBrowser.maybeCompleteAuthSession();

export default function SignInScreen() {
  const { startOAuthFlow } = useOAuth({ strategy: "oauth_google" });

  const signIn = async () => {
    try {
      const { createdSessionId, setActive } = await startOAuthFlow();
      if (createdSessionId && setActive) {
        await setActive({ session: createdSessionId });
        router.replace("/(auth)/onboarding");
      }
    } catch (error) {
      console.error("Google sign in failed", error);
    }
  };

  return (
    <CineScreen>
      <View style={styles.wrapper}>
        <View pointerEvents="none" style={styles.glowTop} />
        <View pointerEvents="none" style={styles.glowBottom} />
        <View style={styles.brandRow}>
          <View style={styles.brandBadge}>
            <Text style={styles.brandBadgeText}>C</Text>
          </View>
          <View style={styles.brandLockup}>
            <Text style={styles.brand}>
              <Text style={styles.brandPrimary}>Cine</Text>
              <Text style={styles.brandAccent}>scope</Text>
            </Text>
            <View style={styles.brandRule} />
          </View>
        </View>
        <Text style={styles.kicker}>A Platform for Indie Filmmakers</Text>
        <Text style={styles.heading}>Where Filmmakers</Text>
        <Text style={styles.headingAccent}>Connect</Text>
        <Text style={styles.body}>
          Discover talent, build your crew, and launch your next project.
        </Text>
        <CineButton label="Sign in with Google" onPress={signIn} />
      </View>
    </CineScreen>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    flex: 1,
    justifyContent: "center",
    paddingVertical: 72,
    position: "relative",
    gap: 8,
  },
  glowTop: {
    position: "absolute",
    top: 40,
    right: -20,
    width: 160,
    height: 160,
    borderRadius: 999,
    backgroundColor: "rgba(245, 158, 11, 0.12)",
  },
  glowBottom: {
    position: "absolute",
    bottom: 20,
    left: -30,
    width: 180,
    height: 180,
    borderRadius: 999,
    backgroundColor: "rgba(244, 63, 94, 0.12)",
  },
  brandRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    marginBottom: 22,
  },
  brandBadge: {
    width: 40,
    height: 40,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "rgba(245, 158, 11, 0.55)",
    backgroundColor: "rgba(245, 158, 11, 0.12)",
    alignItems: "center",
    justifyContent: "center",
  },
  brandBadgeText: {
    color: "#F59E0B",
    fontSize: 20,
    fontWeight: "800",
    fontStyle: "italic",
  },
  brandLockup: {
    flex: 1,
  },
  kicker: {
    color: "#F59E0B",
    fontSize: 11,
    letterSpacing: 2.5,
    textTransform: "uppercase",
    marginBottom: 14,
  },
  brand: {
    fontSize: 30,
    fontWeight: "800",
    letterSpacing: 0.3,
    marginBottom: 8,
  },
  brandPrimary: {
    color: "#ffffff",
  },
  brandAccent: {
    color: "#F59E0B",
    fontStyle: "italic",
  },
  brandRule: {
    width: 84,
    height: 2,
    borderRadius: 2,
    backgroundColor: "rgba(245, 158, 11, 0.75)",
  },
  heading: {
    color: "#ffffff",
    fontSize: 48,
    lineHeight: 54,
    fontWeight: "700",
  },
  headingAccent: {
    color: "#F59E0B",
    fontSize: 48,
    lineHeight: 54,
    fontStyle: "italic",
    fontWeight: "700",
    marginBottom: 16,
  },
  body: {
    color: "#A1A1AA",
    fontSize: 18,
    lineHeight: 28,
    marginBottom: 28,
  },
});
