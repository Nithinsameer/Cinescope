import { action } from "./_generated/server";
import { v } from "convex/values";

const promptTemplates: Record<string, string> = {
  roles_for_short_film: "Suggest a concise set of roles needed for this short film concept:",
  preproduction_checklist: "Generate a short practical pre-production checklist for:",
  starter_learning_path: "Provide a concise beginner learning path for:",
  draft_project_description: "Draft a short and clear project description for:",
};

export const runHelperPrompt = action({
  args: {
    promptType: v.union(
      v.literal("roles_for_short_film"),
      v.literal("preproduction_checklist"),
      v.literal("starter_learning_path"),
      v.literal("draft_project_description"),
    ),
    input: v.string(),
  },
  handler: async (_ctx, args) => {
    const apiKey = process.env.GEMINI_API_KEY;
    const template = promptTemplates[args.promptType];

    if (!apiKey) {
      return {
        text: `${template} ${args.input}\n\nSet GEMINI_API_KEY to enable live responses.`,
      };
    }

    const prompt = `${template}\n\n${args.input}\n\nReturn brief, structured output under 180 words.`;

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
        }),
      },
    );

    if (!response.ok) {
      throw new Error("Failed to run AI helper");
    }

    const data: any = await response.json();
    const text = data?.candidates?.[0]?.content?.parts?.[0]?.text ?? "No response";
    return { text };
  },
});
