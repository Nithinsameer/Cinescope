import { router } from "expo-router";
import { useAction, useQuery } from "convex/react";
import { useState } from "react";
import { Text, View } from "react-native";
import { CineButton } from "@/components/CineButton";
import { CineCard } from "@/components/CineCard";
import { CineInput } from "@/components/CineInput";
import { CineScreen } from "@/components/CineScreen";
import { convexRefs } from "@/lib/convexRefs";
import { DEPARTMENTS } from "@/lib/constants";

export default function LearnTab() {
  const [input, setInput] = useState("");
  const [result, setResult] = useState<string | null>(null);
  const resources = useQuery(convexRefs.learn.listDepartments, {}) ?? [];
  const runHelper = useAction(convexRefs.ai.runHelperPrompt);

  const runAI = async () => {
    const output = await runHelper({ promptType: "starter_learning_path", input: input || "cinematography" });
    setResult(output?.text || "No output");
  };

  return (
    <CineScreen title="Learn" subtitle="Department resources">
      <View className="gap-3 mb-8">
        {(resources.length > 0 ? resources : DEPARTMENTS).map((department: any) => {
          const slug = typeof department === "string" ? department : department.slug;
          const label = typeof department === "string" ? department.replaceAll("-", " ") : department.name;
          return <CineButton key={slug} label={label} variant="outline" onPress={() => router.push(`/learn/${slug}`)} />;
        })}
      </View>

      <Text className="text-white text-2xl font-display mb-2">AI Helper</Text>
      <CineCard>
        <Text className="text-cinescope-muted mb-3">Constrained helper for role suggestions, checklists, starter paths, and short project draft prompts.</Text>
        <CineInput placeholder="Ask for a starter learning path" value={input} onChangeText={setInput} />
        <View className="mt-3"><CineButton label="Run helper" onPress={runAI} /></View>
        {result ? <Text className="text-white mt-3 leading-6">{result}</Text> : null}
      </CineCard>
    </CineScreen>
  );
}
