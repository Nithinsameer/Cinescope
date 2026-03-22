import { convexRefs } from "@/lib/convexRefs";

export function getAiPromptTypeLabel(promptType: keyof typeof promptTypeMap): string {
  return promptTypeMap[promptType];
}

const promptTypeMap = {
  roles_for_short_film: "Suggest roles",
  preproduction_checklist: "Pre-production checklist",
  starter_learning_path: "Starter learning path",
  draft_project_description: "Draft project description",
};

export const aiHelperFunction = convexRefs.ai.runHelperPrompt;
