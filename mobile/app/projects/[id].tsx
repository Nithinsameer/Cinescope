import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery } from "convex/react";
import { router, useLocalSearchParams } from "expo-router";
import { Controller, useForm } from "react-hook-form";
import { Text, View } from "react-native";
import { z } from "zod";
import { CineButton } from "@/components/CineButton";
import { CineCard } from "@/components/CineCard";
import { CineInput } from "@/components/CineInput";
import { CineScreen } from "@/components/CineScreen";
import { convexRefs } from "@/lib/convexRefs";
import { applicationFormSchema } from "@/lib/forms";

type ApplyInput = z.infer<typeof applicationFormSchema>;

export default function ProjectDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const project = useQuery(convexRefs.projects.getProjectById, { projectId: id });
  const apply = useMutation(convexRefs.projects.applyToProject);

  const { control, handleSubmit } = useForm<ApplyInput>({
    resolver: zodResolver(applicationFormSchema),
    defaultValues: { roleAppliedFor: "", message: "" },
  });

  const submit = handleSubmit(async (values) => {
    await apply({ projectId: id, roleAppliedFor: values.roleAppliedFor, message: values.message });
  });

  return (
    <CineScreen title={project?.title || "Project"} subtitle="Project detail">
      <View className="gap-4">
        <CineCard>
          <Text className="text-cinescope-muted">{project?.city} · {project?.projectType} · {project?.status}</Text>
          <Text className="text-white mt-3 leading-6">{project?.description || "Description unavailable."}</Text>
        </CineCard>

        <CineCard>
          <Text className="text-white text-xl font-display mb-3">Apply</Text>
          <View className="gap-3">
            <Controller control={control} name="roleAppliedFor" render={({ field }) => <CineInput placeholder="Role applied for" value={field.value} onChangeText={field.onChange} />} />
            <Controller control={control} name="message" render={({ field }) => <CineInput placeholder="Short intro" multiline value={field.value} onChangeText={field.onChange} />} />
            <CineButton label="Submit application" onPress={submit} />
          </View>
        </CineCard>

        <CineButton label="View applicants" variant="outline" onPress={() => router.push(`/projects/${id}/applicants`)} />
      </View>
    </CineScreen>
  );
}
