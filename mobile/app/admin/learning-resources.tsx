import { useMutation } from "convex/react";
import { useState } from "react";
import { Text, View } from "react-native";
import { CineButton } from "@/components/CineButton";
import { CineCard } from "@/components/CineCard";
import { CineInput } from "@/components/CineInput";
import { CineScreen } from "@/components/CineScreen";
import { convexRefs } from "@/lib/convexRefs";

export default function LearningResourcesAdminScreen() {
  const createResource = useMutation(convexRefs.learn.createLearningResource);
  const [title, setTitle] = useState("");
  const [url, setUrl] = useState("");

  const save = async () => {
    await createResource({
      departmentSlug: "cinematography",
      title,
      type: "article",
      url,
      sourceName: "Manual",
      description: "Added by admin",
      sortOrder: 1,
      isPublished: true,
    });
    setTitle("");
    setUrl("");
  };

  return (
    <CineScreen title="Learning Resources" subtitle="Admin">
      <CineCard>
        <Text className="text-cinescope-muted mb-3">Create curated resources for a department.</Text>
        <View className="gap-3">
          <CineInput placeholder="Resource title" value={title} onChangeText={setTitle} />
          <CineInput placeholder="Resource URL" value={url} onChangeText={setUrl} />
          <CineButton label="Create resource" onPress={save} />
        </View>
      </CineCard>
    </CineScreen>
  );
}
