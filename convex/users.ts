import { mutation, query } from "./_generated/server";
import { v } from "convex/values";

export const getCurrentUser = query({
  args: {},
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) return null;
    const user = await ctx.db
      .query("users")
      .withIndex("by_clerkUserId", (q) => q.eq("clerkUserId", identity.subject))
      .unique();
    return user;
  },
});

export const completeOnboarding = mutation({
  args: {
    name: v.string(),
    email: v.string(),
    imageUrl: v.optional(v.string()),
    userType: v.union(v.literal("crew"), v.literal("projectOwner"), v.literal("both"), v.literal("admin")),
    city: v.string(),
    languages: v.array(v.string()),
    primaryRole: v.string(),
    experienceLevel: v.string(),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Not authenticated");

    const existing = await ctx.db
      .query("users")
      .withIndex("by_clerkUserId", (q) => q.eq("clerkUserId", identity.subject))
      .unique();

    const payload = {
      clerkUserId: identity.subject,
      name: args.name,
      email: args.email,
      imageUrl: args.imageUrl,
      userType: args.userType,
      city: args.city,
      languages: args.languages,
      primaryRole: args.primaryRole,
      experienceLevel: args.experienceLevel,
      isOnboarded: true,
      createdAt: Date.now(),
    } as const;

    if (existing) {
      await ctx.db.patch(existing._id, payload);
      return existing._id;
    }

    const userId = await ctx.db.insert("users", payload);

    const existingProfile = await ctx.db
      .query("profiles")
      .withIndex("by_userId", (q) => q.eq("userId", userId))
      .unique();

    if (!existingProfile) {
      await ctx.db.insert("profiles", {
        userId,
        headline: `${args.primaryRole} available for indie projects`,
        bio: "I am open to collaborating on short films and indie projects.",
        roles: [args.primaryRole],
        skills: [],
        city: args.city,
        languages: args.languages,
        portfolioLinks: [],
        isVerified: false,
        createdAt: Date.now(),
        updatedAt: Date.now(),
      });
    }

    return userId;
  },
});
