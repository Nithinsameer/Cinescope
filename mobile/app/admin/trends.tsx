import { useMutation, useQuery } from "convex/react";
import { useState } from "react";
import { Text, View } from "react-native";
import { CineButton } from "@/components/CineButton";
import { CineCard } from "@/components/CineCard";
import { CineInput } from "@/components/CineInput";
import { CineScreen } from "@/components/CineScreen";
import { convexRefs } from "@/lib/convexRefs";

export default function TrendsAdminScreen() {
  const current = useQuery(convexRefs.trends.getActiveTrendCard, {});
  const update = useMutation(convexRefs.trends.updateTrendCard);
  const [title, setTitle] = useState(current?.title || "");
  const [metric, setMetric] = useState(current?.metricValue || "");

  return (
    <CineScreen title="Trend Card" subtitle="Admin">
      <View className="gap-3">
        <CineCard>
          <Text className="text-cinescope-muted">Single manually curated trend card for MVP home.</Text>
          <View className="gap-3 mt-3">
            <CineInput placeholder="Title" value={title} onChangeText={setTitle} />
            <CineInput placeholder="Metric value" value={metric} onChangeText={setMetric} />
            <CineButton
              label="Publish card"
              onPress={() =>
                update({
                  title,
                  subtitle: "Manual update",
                  metricLabel: "Signal",
                  metricValue: metric,
                  sourceLabel: "Admin",
                  region: "India",
                  isActive: true,
                })
              }
            />
          </View>
        </CineCard>
      </View>
    </CineScreen>
  );
}
