import { useQuery } from "convex/react";
import { Text, View } from "react-native";
import { CineCard } from "@/components/CineCard";
import { CineScreen } from "@/components/CineScreen";
import { convexRefs } from "@/lib/convexRefs";

export default function SavedProjectsScreen() {
  const items = useQuery(convexRefs.bookmarks.listMyBookmarkedProjects, {}) ?? [];

  return (
    <CineScreen title="Saved Projects" subtitle="Bookmarks">
      <View className="gap-3">
        {items.length === 0 ? <CineCard><Text className="text-cinescope-muted">No saved projects yet.</Text></CineCard> : null}
        {items.map((item: any) => (
          <CineCard key={item._id}><Text className="text-white">{item.title || item.entityId}</Text></CineCard>
        ))}
      </View>
    </CineScreen>
  );
}
