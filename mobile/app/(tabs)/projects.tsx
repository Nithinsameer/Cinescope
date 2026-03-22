import { router } from "expo-router";
import { useQuery } from "convex/react";
import { Text, View } from "react-native";
import { CineButton } from "@/components/CineButton";
import { CineCard } from "@/components/CineCard";
import { CineInput } from "@/components/CineInput";
import { CineScreen } from "@/components/CineScreen";
import { convexRefs } from "@/lib/convexRefs";

export default function ProjectsTab() {
  const projects = useQuery(convexRefs.projects.listProjects, { status: undefined, limit: 20 }) ?? [];

  return (
    <CineScreen title="Projects" subtitle="Find and apply">
      <View className="mb-4">
        <CineButton label="Create project" onPress={() => router.push("/projects/create")} />
      </View>
      <View className="gap-3 mb-4">
        <CineInput placeholder="Filter by role needed" />
        <CineInput placeholder="Filter by city" />
        <CineInput placeholder="Filter by type/status" />
      </View>
      <View className="gap-3">
        {projects.length === 0 ? (
          <CineCard><Text className="text-cinescope-muted">No projects found.</Text></CineCard>
        ) : (
          projects.map((project: any) => (
            <CineCard key={project._id}>
              <Text className="text-white text-xl font-display">{project.title}</Text>
              <Text className="text-cinescope-muted">{project.city} · {project.projectType} · {project.status}</Text>
              <View className="mt-3"><CineButton label="Open project" variant="outline" onPress={() => router.push(`/projects/${project._id}`)} /></View>
            </CineCard>
          ))
        )}
      </View>
    </CineScreen>
  );
}
