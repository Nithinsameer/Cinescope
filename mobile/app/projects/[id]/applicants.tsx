import { useMutation, useQuery } from "convex/react";
import { useLocalSearchParams } from "expo-router";
import { Text, View } from "react-native";
import { CineButton } from "@/components/CineButton";
import { CineCard } from "@/components/CineCard";
import { CineScreen } from "@/components/CineScreen";
import { convexRefs } from "@/lib/convexRefs";

export default function ProjectApplicantsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const applicants = useQuery(convexRefs.projects.listProjectApplicants, { projectId: id }) ?? [];
  const updateStatus = useMutation(convexRefs.projects.updateApplicationStatus);

  return (
    <CineScreen title="Applicants" subtitle="Owner review">
      <View className="gap-3">
        {applicants.length === 0 ? <CineCard><Text className="text-cinescope-muted">No applicants yet.</Text></CineCard> : null}
        {applicants.map((applicant: any) => (
          <CineCard key={applicant._id}>
            <Text className="text-white text-lg font-display">{applicant.roleAppliedFor}</Text>
            <Text className="text-cinescope-muted">{applicant.message}</Text>
            <View className="mt-3 flex-row gap-2">
              <View className="flex-1"><CineButton label="Shortlist" onPress={() => updateStatus({ applicationId: applicant._id, status: "shortlisted" })} /></View>
              <View className="flex-1"><CineButton label="Reject" variant="outline" onPress={() => updateStatus({ applicationId: applicant._id, status: "rejected" })} /></View>
            </View>
          </CineCard>
        ))}
      </View>
    </CineScreen>
  );
}
