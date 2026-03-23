import { zodResolver } from "@hookform/resolvers/zod";
import { useAuth, useUser } from "@clerk/clerk-expo";
import { useMutation } from "convex/react";
import { router } from "expo-router";
import { useState } from "react";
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
  const { isLoaded, isSignedIn, getToken } = useAuth();
  const { user } = useUser();
  const completeOnboarding = useMutation(convexRefs.users.completeOnboarding);
  const [submitError, setSubmitError] = useState<string | null>(null);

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
    if (!isLoaded || !isSignedIn) {
      setSubmitError("Authentication is not ready yet. Please wait a moment and try again.");
      return;
    }

    const convexToken = await getToken({ template: "convex", skipCache: true }).catch(() => null);
    if (!convexToken) {
      setSubmitError("Convex JWT is missing. In Clerk, create JWT template 'convex', then sign out/in and try again.");
      return;
    }

    setSubmitError(null);
    try {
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
    } catch (error: any) {
      const message = String(error?.message || error);
      if (message.toLowerCase().includes("not authenticated")) {
        setSubmitError("Sign-in token is missing for Convex. In Clerk Dashboard, create a JWT template named 'convex', then sign out/in and try again.");
      } else {
        setSubmitError("Unable to complete onboarding right now. Please try again.");
      }
    }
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
        {submitError ? <Text style={{ color: "#F87171", fontSize: 13 }}>{submitError}</Text> : null}
        <CineButton label="Complete onboarding" onPress={submit} />
      </View>
    </CineScreen>
  );
}
