import { useClerk, useUser } from "@clerk/clerk-expo";
import { router } from "expo-router";
import { Text, View } from "react-native";
import { CineButton } from "@/components/CineButton";
import { CineCard } from "@/components/CineCard";
import { CineScreen } from "@/components/CineScreen";

export default function ProfileTab() {
  const { user } = useUser();
  const { signOut } = useClerk();

  return (
    <CineScreen title="Profile" subtitle="Your account">
      <View className="gap-3">
        <CineCard>
          <Text className="text-white text-2xl font-display">{user?.fullName || "Filmmaker"}</Text>
          <Text className="text-cinescope-muted">{user?.primaryEmailAddress?.emailAddress}</Text>
        </CineCard>
        <CineButton label="Edit profile" variant="outline" onPress={() => router.push("/profile/edit")} />
        <CineButton label="Saved creators" variant="outline" onPress={() => router.push("/profile/saved-profiles")} />
        <CineButton label="Saved projects" variant="outline" onPress={() => router.push("/profile/saved-projects")} />
        <CineButton label="Admin: verify profiles" variant="outline" onPress={() => router.push("/admin/verify-profiles")} />
        <CineButton label="Sign out" onPress={() => signOut(() => router.replace("/(auth)/sign-in"))} />
      </View>
    </CineScreen>
  );
}
