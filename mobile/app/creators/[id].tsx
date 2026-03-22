import { useLocalSearchParams } from "expo-router";
import { useQuery } from "convex/react";
import { Text, View } from "react-native";
import { CineButton } from "@/components/CineButton";
import { CineCard } from "@/components/CineCard";
import { CineScreen } from "@/components/CineScreen";
import { convexRefs } from "@/lib/convexRefs";

export default function CreatorDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const profile = useQuery(convexRefs.profiles.getProfileById, { profileId: id });

  return (
    <CineScreen title="Creator" subtitle="Detail">
      <CineCard>
        <Text className="text-white text-2xl font-display">{profile?.headline || "Creator profile"}</Text>
        <Text className="text-cinescope-muted mt-1">{profile?.city || "City not set"}</Text>
        <Text className="text-cinescope-muted mt-3">{profile?.bio || "Profile description not available."}</Text>
        <View className="mt-4">
          <CineButton label="Save creator" onPress={() => {}} />
        </View>
      </CineCard>
    </CineScreen>
  );
}
