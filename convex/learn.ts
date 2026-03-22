import { mutation, query } from "./_generated/server";
import { v } from "convex/values";
import { requireUser } from "./helpers";

const defaultDepartments = [
  { slug: "direction", name: "Direction", description: "Story and performance leadership", order: 1 },
  { slug: "cinematography", name: "Cinematography", description: "Camera and visual language", order: 2 },
  { slug: "editing", name: "Editing", description: "Narrative structure and rhythm", order: 3 },
  { slug: "writing", name: "Writing", description: "Screenplay and dialogue", order: 4 },
  { slug: "acting", name: "Acting", description: "Character and performance", order: 5 },
  { slug: "music-production", name: "Music Production", description: "Score and audio motifs", order: 6 },
  { slug: "sound-design", name: "Sound Design", description: "Sound texture and impact", order: 7 },
  { slug: "production", name: "Production", description: "Scheduling and logistics", order: 8 },
];

export const listDepartments = query({
  args: {},
  handler: async (ctx) => {
    const departments = await ctx.db.query("departments").collect();
    if (departments.length === 0) return defaultDepartments;
    return departments.sort((a, b) => a.order - b.order);
  },
});

export const getDepartmentDetail = query({
  args: { departmentSlug: v.string() },
  handler: async (ctx, args) => {
    const department = await ctx.db.query("departments").withIndex("by_slug", (q) => q.eq("slug", args.departmentSlug)).unique();
    return department || defaultDepartments.find((d) => d.slug === args.departmentSlug) || null;
  },
});

export const listDepartmentResources = query({
  args: { departmentSlug: v.string() },
  handler: async (ctx, args) => {
    const resources = await ctx.db
      .query("learningResources")
      .withIndex("by_departmentSlug", (q) => q.eq("departmentSlug", args.departmentSlug))
      .collect();
    return resources.filter((r) => r.isPublished).sort((a, b) => a.sortOrder - b.sortOrder);
  },
});

export const createLearningResource = mutation({
  args: {
    departmentSlug: v.string(),
    title: v.string(),
    type: v.union(v.literal("article"), v.literal("youtube"), v.literal("website")),
    url: v.string(),
    sourceName: v.string(),
    description: v.optional(v.string()),
    sortOrder: v.number(),
    isPublished: v.boolean(),
  },
  handler: async (ctx, args) => {
    const user = await requireUser(ctx);
    if (user.userType !== "admin") throw new Error("Forbidden");
    return await ctx.db.insert("learningResources", args);
  },
});

export const updateLearningResource = mutation({
  args: {
    resourceId: v.string(),
    title: v.optional(v.string()),
    description: v.optional(v.string()),
    url: v.optional(v.string()),
    sortOrder: v.optional(v.number()),
    isPublished: v.optional(v.boolean()),
  },
  handler: async (ctx, args) => {
    const user = await requireUser(ctx);
    if (user.userType !== "admin") throw new Error("Forbidden");

    const resource = await ctx.db.get(args.resourceId as any);
    if (!resource) throw new Error("Resource not found");

    await ctx.db.patch(resource._id, {
      title: args.title ?? resource.title,
      description: args.description ?? resource.description,
      url: args.url ?? resource.url,
      sortOrder: args.sortOrder ?? resource.sortOrder,
      isPublished: args.isPublished ?? resource.isPublished,
    });

    return resource._id;
  },
});
