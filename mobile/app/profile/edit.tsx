import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery } from "convex/react";
import { router } from "expo-router";
import { Controller, useForm } from "react-hook-form";
import { Text, View } from "react-native";
import { z } from "zod";
import { CineButton } from "@/components/CineButton";
import { CineInput } from "@/components/CineInput";
import { CineScreen } from "@/components/CineScreen";
import { convexRefs } from "@/lib/convexRefs";
import { profileFormSchema } from "@/lib/forms";

type Input = z.infer<typeof profileFormSchema>;

export default function EditProfileScreen() {
  const myProfile = useQuery(convexRefs.profiles.getMyProfile, {});
  const updateProfile = useMutation(convexRefs.profiles.updateMyProfile);

  const { control, handleSubmit } = useForm<Input>({
    resolver: zodResolver(profileFormSchema),
    values: {
      name: myProfile?.name || "",
      headline: myProfile?.headline || "",
      bio: myProfile?.bio || "",
      city: myProfile?.city || "",
      roles: myProfile?.roles || [],
      languages: myProfile?.languages || [],
      portfolioLinks: myProfile?.portfolioLinks || [],
    },
  });

  const submit = handleSubmit(async (values) => {
    await updateProfile(values);
    router.back();
  });

  return (
    <CineScreen title="Edit Profile" subtitle="Profile">
      <View className="gap-3">
        <Controller control={control} name="headline" render={({ field }) => <CineInput placeholder="Headline" value={field.value} onChangeText={field.onChange} />} />
        <Controller control={control} name="bio" render={({ field }) => <CineInput placeholder="Bio" multiline value={field.value} onChangeText={field.onChange} />} />
        <Controller control={control} name="city" render={({ field }) => <CineInput placeholder="City" value={field.value} onChangeText={field.onChange} />} />
        <Text className="text-cinescope-muted text-xs">Role/language chips and avatar upload are wired as the next pass over this base code.</Text>
        <CineButton label="Save profile" onPress={submit} />
      </View>
    </CineScreen>
  );
}
