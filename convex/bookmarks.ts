import { mutation, query } from "./_generated/server";
import { v } from "convex/values";
import { requireUser } from "./helpers";

export const toggleBookmark = mutation({
  args: {
    entityType: v.union(v.literal("profile"), v.literal("project")),
    entityId: v.string(),
  },
  handler: async (ctx, args) => {
    const user = await requireUser(ctx);
    const existing = await ctx.db
      .query("bookmarks")
      .withIndex("by_user_entity", (q) => q.eq("userId", user._id).eq("entityType", args.entityType).eq("entityId", args.entityId))
      .unique();

    if (existing) {
      await ctx.db.delete(existing._id);
      return { bookmarked: false };
    }

    await ctx.db.insert("bookmarks", {
      userId: user._id,
      entityType: args.entityType,
      entityId: args.entityId,
      createdAt: Date.now(),
    });

    return { bookmarked: true };
  },
});

export const listMyBookmarkedProfiles = query({
  args: {},
  handler: async (ctx) => {
    const user = await requireUser(ctx);
    const bookmarks = await ctx.db
      .query("bookmarks")
      .withIndex("by_userId", (q) => q.eq("userId", user._id))
      .collect();

    const profileBookmarks = bookmarks.filter((b) => b.entityType === "profile");
    return await Promise.all(profileBookmarks.map((b) => ctx.db.get(b.entityId as any)));
  },
});

export const listMyBookmarkedProjects = query({
  args: {},
  handler: async (ctx) => {
    const user = await requireUser(ctx);
    const bookmarks = await ctx.db
      .query("bookmarks")
      .withIndex("by_userId", (q) => q.eq("userId", user._id))
      .collect();

    const projectBookmarks = bookmarks.filter((b) => b.entityType === "project");
    return await Promise.all(projectBookmarks.map((b) => ctx.db.get(b.entityId as any)));
  },
});
