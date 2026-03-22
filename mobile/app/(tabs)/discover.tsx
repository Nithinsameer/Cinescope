import { router } from "expo-router";
import { useQuery } from "convex/react";
import { Text, View } from "react-native";
import { CineButton } from "@/components/CineButton";
import { CineCard } from "@/components/CineCard";
import { CineInput } from "@/components/CineInput";
import { CineScreen } from "@/components/CineScreen";
import { convexRefs } from "@/lib/convexRefs";

export default function DiscoverTab() {
  const profiles = useQuery(convexRefs.profiles.listProfiles, {
    role: undefined,
    city: undefined,
    language: undefined,
    experience: undefined,
    limit: 20,
  }) ?? [];

  return (
    <CineScreen title="Discover" subtitle="Browse creators">
      <View className="gap-3 mb-4">
        <CineInput placeholder="Filter by role" />
        <CineInput placeholder="Filter by city" />
        <CineInput placeholder="Filter by language" />
      </View>

      <View className="gap-3">
        {profiles.length === 0 ? (
          <CineCard>
            <Text className="text-cinescope-muted">No creators found.</Text>
          </CineCard>
        ) : (
          profiles.map((profile: any) => (
            <CineCard key={profile._id}>
              <Text className="text-white text-xl font-display">{profile.headline || "Creator"}</Text>
              <Text className="text-cinescope-muted">{profile.city} · {profile.languages?.join(", ")}</Text>
              <View className="mt-3 flex-row gap-2">
                <View className="flex-1">
                  <CineButton label="Open" variant="outline" onPress={() => router.push(`/creators/${profile._id}`)} />
                </View>
                <View className="flex-1">
                  <CineButton label="Save" onPress={() => {}} />
                </View>
              </View>
            </CineCard>
          ))
        )}
      </View>
    </CineScreen>
  );
}
