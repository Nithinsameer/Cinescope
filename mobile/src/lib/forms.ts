import { z } from "zod";

export const profileFormSchema = z.object({
  name: z.string().min(2),
  headline: z.string().min(4),
  bio: z.string().min(20),
  city: z.string().min(2),
  roles: z.array(z.string()).min(1),
  languages: z.array(z.string()).min(1),
  portfolioLinks: z.array(z.string().url()),
});

export const projectFormSchema = z.object({
  title: z.string().min(3),
  description: z.string().min(20),
  city: z.string().min(2),
  projectType: z.string().min(2),
  rolesNeeded: z.array(z.string()).min(1),
  status: z.enum(["open", "closed"]),
});

export const applicationFormSchema = z.object({
  roleAppliedFor: z.string().min(2),
  message: z.string().min(10),
});

export const aiHelperSchema = z.object({
  promptType: z.enum([
    "roles_for_short_film",
    "preproduction_checklist",
    "starter_learning_path",
    "draft_project_description",
  ]),
  input: z.string().min(8).max(800),
});
