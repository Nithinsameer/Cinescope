import { router } from "expo-router";
import { useQuery } from "convex/react";
import { Text, View } from "react-native";
import { CineButton } from "@/components/CineButton";
import { CineCard } from "@/components/CineCard";
import { CineInput } from "@/components/CineInput";
import { CineScreen } from "@/components/CineScreen";
import { convexRefs } from "@/lib/convexRefs";

export default function HomeTab() {
  const featured = useQuery(convexRefs.profiles.listFeaturedProfiles, { limit: 4 }) ?? [];
  const projects = useQuery(convexRefs.projects.listProjects, { status: "open", limit: 4 }) ?? [];
  const trendCard = useQuery(convexRefs.trends.getActiveTrendCard, {});

  return (
    <CineScreen title="Home" subtitle="Cinescope">
      <View className="gap-4">
        <CineInput placeholder="Search creators or projects" />
        <View className="gap-2">
          <Text className="text-white text-2xl font-display">Featured Creators</Text>
          {featured.length === 0 ? <CineCard><Text className="text-cinescope-muted">No featured creators yet.</Text></CineCard> : null}
          {featured.map((profile: any) => (
            <CineCard key={profile._id}>
              <Text className="text-white text-lg font-display">{profile.headline}</Text>
              <Text className="text-cinescope-muted">{profile.city} · {profile.roles?.join(", ")}</Text>
              <View className="mt-3"><CineButton label="View profile" variant="outline" onPress={() => router.push(`/creators/${profile._id}`)} /></View>
            </CineCard>
          ))}
        </View>

        <View className="gap-2">
          <Text className="text-white text-2xl font-display">Recent Open Projects</Text>
          {projects.length === 0 ? <CineCard><Text className="text-cinescope-muted">No open projects yet.</Text></CineCard> : null}
          {projects.map((project: any) => (
            <CineCard key={project._id}>
              <Text className="text-white text-lg font-display">{project.title}</Text>
              <Text className="text-cinescope-muted">{project.city} · {project.projectType}</Text>
              <View className="mt-3"><CineButton label="View project" variant="outline" onPress={() => router.push(`/projects/${project._id}`)} /></View>
            </CineCard>
          ))}
        </View>

        <View className="gap-2">
          <Text className="text-white text-2xl font-display">Trend Card</Text>
          <CineCard>
            <Text className="text-white text-lg font-display">{trendCard?.title || "No trend card published"}</Text>
            <Text className="text-cinescope-muted">{trendCard?.subtitle || "Admin can publish one active trend card for MVP."}</Text>
          </CineCard>
        </View>
      </View>
    </CineScreen>
  );
}
