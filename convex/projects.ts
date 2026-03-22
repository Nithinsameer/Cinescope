import { mutation, query } from "./_generated/server";
import { v } from "convex/values";
import { requireUser } from "./helpers";

export const createProject = mutation({
  args: {
    title: v.string(),
    description: v.string(),
    city: v.string(),
    projectType: v.string(),
    rolesNeeded: v.array(v.string()),
    status: v.union(v.literal("open"), v.literal("closed")),
    genre: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const user = await requireUser(ctx);
    return await ctx.db.insert("projects", {
      ownerUserId: user._id,
      title: args.title,
      description: args.description,
      city: args.city,
      projectType: args.projectType,
      genre: args.genre,
      rolesNeeded: args.rolesNeeded,
      status: args.status,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    });
  },
});

export const updateProject = mutation({
  args: {
    projectId: v.string(),
    title: v.optional(v.string()),
    description: v.optional(v.string()),
    status: v.optional(v.union(v.literal("open"), v.literal("closed"))),
  },
  handler: async (ctx, args) => {
    const user = await requireUser(ctx);
    const project = await ctx.db.get(args.projectId as any);
    if (!project) throw new Error("Project not found");
    if (project.ownerUserId !== user._id) throw new Error("Forbidden");

    await ctx.db.patch(project._id, {
      title: args.title ?? project.title,
      description: args.description ?? project.description,
      status: args.status ?? project.status,
      updatedAt: Date.now(),
    });

    return project._id;
  },
});

export const getProjectById = query({
  args: { projectId: v.string() },
  handler: async (ctx, args) => await ctx.db.get(args.projectId as any),
});

export const listProjects = query({
  args: {
    status: v.optional(v.union(v.literal("open"), v.literal("closed"))),
    limit: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const data = args.status
      ? await ctx.db.query("projects").withIndex("by_status", (q) => q.eq("status", args.status!)).take(args.limit ?? 20)
      : await ctx.db.query("projects").take(args.limit ?? 20);
    return data;
  },
});

export const listMyProjects = query({
  args: {},
  handler: async (ctx) => {
    const user = await requireUser(ctx);
    return await ctx.db.query("projects").withIndex("by_ownerUserId", (q) => q.eq("ownerUserId", user._id)).collect();
  },
});

export const applyToProject = mutation({
  args: {
    projectId: v.string(),
    roleAppliedFor: v.string(),
    message: v.string(),
  },
  handler: async (ctx, args) => {
    const user = await requireUser(ctx);
    const project = await ctx.db.get(args.projectId as any);
    if (!project) throw new Error("Project not found");

    const existing = await ctx.db
      .query("projectApplications")
      .withIndex("by_projectId_applicantUserId_roleAppliedFor", (q) =>
        q.eq("projectId", project._id).eq("applicantUserId", user._id).eq("roleAppliedFor", args.roleAppliedFor),
      )
      .unique();

    if (existing) throw new Error("Application already exists for this role");

    return await ctx.db.insert("projectApplications", {
      projectId: project._id,
      applicantUserId: user._id,
      roleAppliedFor: args.roleAppliedFor,
      message: args.message,
      status: "applied",
      createdAt: Date.now(),
      updatedAt: Date.now(),
    });
  },
});

export const listProjectApplicants = query({
  args: { projectId: v.string() },
  handler: async (ctx, args) => {
    const project = await ctx.db.get(args.projectId as any);
    if (!project) return [];
    return await ctx.db.query("projectApplications").withIndex("by_projectId", (q) => q.eq("projectId", project._id)).collect();
  },
});

export const updateApplicationStatus = mutation({
  args: {
    applicationId: v.string(),
    status: v.union(v.literal("applied"), v.literal("shortlisted"), v.literal("rejected")),
  },
  handler: async (ctx, args) => {
    const user = await requireUser(ctx);
    const app = await ctx.db.get(args.applicationId as any);
    if (!app) throw new Error("Application not found");

    const project = await ctx.db.get(app.projectId);
    if (!project || project.ownerUserId !== user._id) throw new Error("Forbidden");

    await ctx.db.patch(app._id, { status: args.status, updatedAt: Date.now() });
    return app._id;
  },
});
