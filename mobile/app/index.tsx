import { useAuth } from "@clerk/clerk-expo";
import { Redirect } from "expo-router";
import { useQuery } from "convex/react";
import { ActivityIndicator, View } from "react-native";
import { convexRefs } from "@/lib/convexRefs";

export default function Index() {
  const { isLoaded, isSignedIn } = useAuth();
  const user = useQuery(convexRefs.users.getCurrentUser, {});

  if (!isLoaded) {
    return (
      <View className="flex-1 bg-cinescope-bg items-center justify-center">
        <ActivityIndicator color="#F59E0B" />
      </View>
    );
  }

  if (!isSignedIn) {
    return <Redirect href="/(auth)/sign-in" />;
  }

  if (user === undefined) {
    return (
      <View className="flex-1 bg-cinescope-bg items-center justify-center">
        <ActivityIndicator color="#F59E0B" />
      </View>
    );
  }

  if (!user || !user.isOnboarded) {
    return <Redirect href="/(auth)/onboarding" />;
  }

  return <Redirect href="/(tabs)/home" />;
}
