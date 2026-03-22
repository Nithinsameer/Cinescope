import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "convex/react";
import { router } from "expo-router";
import { Controller, useForm } from "react-hook-form";
import { Text, View } from "react-native";
import { z } from "zod";
import { CineButton } from "@/components/CineButton";
import { CineInput } from "@/components/CineInput";
import { CineScreen } from "@/components/CineScreen";
import { convexRefs } from "@/lib/convexRefs";
import { projectFormSchema } from "@/lib/forms";

type Input = z.infer<typeof projectFormSchema>;

export default function CreateProjectScreen() {
  const createProject = useMutation(convexRefs.projects.createProject);
  const { control, handleSubmit } = useForm<Input>({
    resolver: zodResolver(projectFormSchema),
    defaultValues: {
      title: "",
      description: "",
      city: "",
      projectType: "short-film",
      rolesNeeded: [],
      status: "open",
    },
  });

  const submit = handleSubmit(async (values) => {
    await createProject({ ...values, rolesNeeded: values.rolesNeeded.length ? values.rolesNeeded : ["Cinematographer"] });
    router.replace("/(tabs)/projects");
  });

  return (
    <CineScreen title="Create Project" subtitle="Projects">
      <View className="gap-3">
        <Controller control={control} name="title" render={({ field }) => <CineInput placeholder="Project title" value={field.value} onChangeText={field.onChange} />} />
        <Controller control={control} name="description" render={({ field }) => <CineInput placeholder="Description" multiline value={field.value} onChangeText={field.onChange} />} />
        <Controller control={control} name="city" render={({ field }) => <CineInput placeholder="City" value={field.value} onChangeText={field.onChange} />} />
        <Controller control={control} name="projectType" render={({ field }) => <CineInput placeholder="Project type" value={field.value} onChangeText={field.onChange} />} />
        <Text className="text-cinescope-muted text-xs">Roles can be comma-separated in next iteration; MVP defaults one role if empty.</Text>
        <CineButton label="Publish project" onPress={submit} />
      </View>
    </CineScreen>
  );
}
