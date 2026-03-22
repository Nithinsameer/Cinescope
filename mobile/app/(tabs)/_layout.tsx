import { Tabs } from "expo-router";
import { Clapperboard, Compass, BookOpen, User, BriefcaseBusiness } from "lucide-react-native";

const tabBarStyle = {
  backgroundColor: "#0a0a0a",
  borderTopColor: "#27272A",
};

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: "#F59E0B",
        tabBarInactiveTintColor: "#A1A1AA",
        tabBarStyle,
      }}
    >
      <Tabs.Screen name="home" options={{ title: "Home", tabBarIcon: ({ color, size }) => <Clapperboard {...({ color, size } as any)} /> }} />
      <Tabs.Screen name="discover" options={{ title: "Discover", tabBarIcon: ({ color, size }) => <Compass {...({ color, size } as any)} /> }} />
      <Tabs.Screen name="projects" options={{ title: "Projects", tabBarIcon: ({ color, size }) => <BriefcaseBusiness {...({ color, size } as any)} /> }} />
      <Tabs.Screen name="learn" options={{ title: "Learn", tabBarIcon: ({ color, size }) => <BookOpen {...({ color, size } as any)} /> }} />
      <Tabs.Screen name="profile" options={{ title: "Profile", tabBarIcon: ({ color, size }) => <User {...({ color, size } as any)} /> }} />
    </Tabs>
  );
}
