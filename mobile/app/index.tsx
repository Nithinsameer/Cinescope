import { useAuth } from "@clerk/clerk-expo";
import { Redirect } from "expo-router";
import { useQuery } from "convex/react";
import { ActivityIndicator, StyleSheet, Text, View } from "react-native";
import { convexRefs } from "@/lib/convexRefs";

export default function Index() {
  const { isLoaded, isSignedIn } = useAuth();
  const user = useQuery(convexRefs.users.getCurrentUser, {});

  if (!isLoaded) {
    return (
      <View style={styles.stateContainer}>
        <ActivityIndicator color="#F59E0B" />
        <Text style={styles.stateText}>Loading auth...</Text>
      </View>
    );
  }

  if (!isSignedIn) {
    return <Redirect href="/(auth)/sign-in" />;
  }

  if (user === undefined) {
    return (
      <View style={styles.stateContainer}>
        <ActivityIndicator color="#F59E0B" />
        <Text style={styles.stateText}>Loading profile...</Text>
      </View>
    );
  }

  if (!user || !user.isOnboarded) {
    return <Redirect href="/(auth)/onboarding" />;
  }

  return <Redirect href="/(tabs)/home" />;
}

const styles = StyleSheet.create({
  stateContainer: {
    flex: 1,
    backgroundColor: "#0a0a0a",
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
  },
  stateText: {
    color: "#ffffff",
    fontSize: 14,
  },
});
