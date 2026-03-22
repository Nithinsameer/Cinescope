import { useLocalSearchParams } from "expo-router";
import { useQuery } from "convex/react";
import { Linking, Text, View } from "react-native";
import { CineButton } from "@/components/CineButton";
import { CineCard } from "@/components/CineCard";
import { CineScreen } from "@/components/CineScreen";
import { convexRefs } from "@/lib/convexRefs";

export default function DepartmentScreen() {
  const { department } = useLocalSearchParams<{ department: string }>();
  const detail = useQuery(convexRefs.learn.getDepartmentDetail, { departmentSlug: department });
  const resources = useQuery(convexRefs.learn.listDepartmentResources, { departmentSlug: department }) ?? [];

  return (
    <CineScreen title={detail?.name || department} subtitle="Learn department">
      <View className="gap-3">
        <CineCard><Text className="text-cinescope-muted">{detail?.description || "Curated resources for this department."}</Text></CineCard>
        {resources.length === 0 ? <CineCard><Text className="text-cinescope-muted">No resources published yet.</Text></CineCard> : null}
        {resources.map((resource: any) => (
          <CineCard key={resource._id}>
            <Text className="text-white text-lg font-display">{resource.title}</Text>
            <Text className="text-cinescope-muted">{resource.type} · {resource.sourceName}</Text>
            <View className="mt-3"><CineButton label="Open resource" variant="outline" onPress={() => Linking.openURL(resource.url)} /></View>
          </CineCard>
        ))}
      </View>
    </CineScreen>
  );
}
