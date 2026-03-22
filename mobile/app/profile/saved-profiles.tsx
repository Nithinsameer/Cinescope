import { useQuery } from "convex/react";
import { Text, View } from "react-native";
import { CineCard } from "@/components/CineCard";
import { CineScreen } from "@/components/CineScreen";
import { convexRefs } from "@/lib/convexRefs";

export default function SavedProfilesScreen() {
  const items = useQuery(convexRefs.bookmarks.listMyBookmarkedProfiles, {}) ?? [];

  return (
    <CineScreen title="Saved Creators" subtitle="Bookmarks">
      <View className="gap-3">
        {items.length === 0 ? <CineCard><Text className="text-cinescope-muted">No saved creators yet.</Text></CineCard> : null}
        {items.map((item: any) => (
          <CineCard key={item._id}><Text className="text-white">{item.headline || item.entityId}</Text></CineCard>
        ))}
      </View>
    </CineScreen>
  );
}
