import * as WebBrowser from "expo-web-browser";
import { useOAuth } from "@clerk/clerk-expo";
import { router } from "expo-router";
import { View, Text } from "react-native";
import { CineButton } from "@/components/CineButton";
import { CineScreen } from "@/components/CineScreen";

WebBrowser.maybeCompleteAuthSession();

export default function SignInScreen() {
  const { startOAuthFlow } = useOAuth({ strategy: "oauth_google" });

  const signIn = async () => {
    try {
      const { createdSessionId, setActive } = await startOAuthFlow();
      if (createdSessionId && setActive) {
        await setActive({ session: createdSessionId });
        router.replace("/(auth)/onboarding");
      }
    } catch (error) {
      console.error("Google sign in failed", error);
    }
  };

  return (
    <CineScreen>
      <View className="flex-1 min-h-screen justify-center py-20">
        <Text className="text-cinescope-amber text-xs uppercase tracking-[3px] mb-6">A Platform for Indie Filmmakers</Text>
        <Text className="text-white text-6xl leading-[62px] font-display">Where Filmmakers</Text>
        <Text className="text-cinescope-amber text-6xl leading-[62px] font-display italic mb-6">Connect</Text>
        <Text className="text-cinescope-muted text-lg leading-8 mb-10">
          Discover talent, build your crew, and launch your next project.
        </Text>
        <CineButton label="Sign in with Google" onPress={signIn} />
      </View>
    </CineScreen>
  );
}
