import { zodResolver } from "@hookform/resolvers/zod";
import { useUser } from "@clerk/clerk-expo";
import { useMutation } from "convex/react";
import { router } from "expo-router";
import { Controller, useForm } from "react-hook-form";
import { Text, View } from "react-native";
import { z } from "zod";
import { CineButton } from "@/components/CineButton";
import { CineInput } from "@/components/CineInput";
import { CineScreen } from "@/components/CineScreen";
import { convexRefs } from "@/lib/convexRefs";
import { LANGUAGES } from "@/lib/constants";

const onboardingSchema = z.object({
  userType: z.enum(["crew", "projectOwner", "both"]),
  city: z.string().min(2),
  primaryRole: z.string().min(2),
  language: z.string().min(2),
  experienceLevel: z.enum(["beginner", "intermediate", "advanced"]),
});

type OnboardingInput = z.infer<typeof onboardingSchema>;

export default function OnboardingScreen() {
  const { user } = useUser();
  const completeOnboarding = useMutation(convexRefs.users.completeOnboarding);

  const { control, handleSubmit } = useForm<OnboardingInput>({
    resolver: zodResolver(onboardingSchema),
    defaultValues: {
      userType: "crew",
      city: "",
      primaryRole: "",
      language: "English",
      experienceLevel: "beginner",
    },
  });

  const submit = handleSubmit(async (values) => {
    await completeOnboarding({
      name: user?.fullName || "",
      email: user?.primaryEmailAddress?.emailAddress || "",
      imageUrl: user?.imageUrl || "",
      userType: values.userType,
      city: values.city,
      primaryRole: values.primaryRole,
      languages: [values.language],
      experienceLevel: values.experienceLevel,
    });
    router.replace("/(tabs)/home");
  });

  return (
    <CineScreen title="Onboarding" subtitle="Set up your profile">
      <View className="gap-4">
        <Controller
          control={control}
          name="city"
          render={({ field }) => <CineInput placeholder="City" value={field.value} onChangeText={field.onChange} />}
        />
        <Controller
          control={control}
          name="primaryRole"
          render={({ field }) => <CineInput placeholder="Primary role (e.g. Cinematographer)" value={field.value} onChangeText={field.onChange} />}
        />
        <Controller
          control={control}
          name="language"
          render={({ field }) => <CineInput placeholder="Language" value={field.value} onChangeText={field.onChange} />}
        />
        <Text className="text-cinescope-muted text-xs">Suggested: {LANGUAGES.join(", ")}</Text>
        <CineButton label="Complete onboarding" onPress={submit} />
      </View>
    </CineScreen>
  );
}
