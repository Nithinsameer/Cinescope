import { useMutation, useQuery } from "convex/react";
import { Text, View } from "react-native";
import { CineButton } from "@/components/CineButton";
import { CineCard } from "@/components/CineCard";
import { CineScreen } from "@/components/CineScreen";
import { convexRefs } from "@/lib/convexRefs";

export default function VerifyProfilesScreen() {
  const profiles = useQuery(convexRefs.profiles.listProfiles, { limit: 50 }) ?? [];
  const verify = useMutation(convexRefs.profiles.verifyProfile);

  return (
    <CineScreen title="Verify Profiles" subtitle="Admin">
      <View className="gap-3">
        {profiles.map((profile: any) => (
          <CineCard key={profile._id}>
            <Text className="text-white text-lg font-display">{profile.headline || profile._id}</Text>
            <Text className="text-cinescope-muted">{profile.city} · {profile.isVerified ? "Verified" : "Unverified"}</Text>
            <View className="mt-3">
              <CineButton
                label={profile.isVerified ? "Unverify" : "Verify"}
                onPress={() => verify({ profileId: profile._id, isVerified: !profile.isVerified })}
              />
            </View>
          </CineCard>
        ))}
      </View>
    </CineScreen>
  );
}
