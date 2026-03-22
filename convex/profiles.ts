import { mutation, query } from "./_generated/server";
import { v } from "convex/values";
import { requireUser } from "./helpers";

export const getMyProfile = query({
  args: {},
  handler: async (ctx) => {
    const user = await requireUser(ctx);
    const profile = await ctx.db
      .query("profiles")
      .withIndex("by_userId", (q) => q.eq("userId", user._id))
      .unique();
    return {
      name: user.name,
      email: user.email,
      ...profile,
    };
  },
});

export const getProfileById = query({
  args: { profileId: v.string() },
  handler: async (ctx, args) => {
    return await ctx.db.get(args.profileId as any);
  },
});

export const updateMyProfile = mutation({
  args: {
    name: v.optional(v.string()),
    headline: v.string(),
    bio: v.string(),
    city: v.string(),
    roles: v.array(v.string()),
    languages: v.array(v.string()),
    portfolioLinks: v.array(v.string()),
  },
  handler: async (ctx, args) => {
    const user = await requireUser(ctx);
    const profile = await ctx.db
      .query("profiles")
      .withIndex("by_userId", (q) => q.eq("userId", user._id))
      .unique();

    if (!profile) throw new Error("Profile not found");

    await ctx.db.patch(profile._id, {
      headline: args.headline,
      bio: args.bio,
      city: args.city,
      roles: args.roles,
      languages: args.languages,
      portfolioLinks: args.portfolioLinks,
      updatedAt: Date.now(),
    });

    return profile._id;
  },
});

export const listProfiles = query({
  args: {
    role: v.optional(v.string()),
    city: v.optional(v.string()),
    language: v.optional(v.string()),
    experience: v.optional(v.string()),
    limit: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const results = await ctx.db.query("profiles").take(args.limit ?? 20);
    return results.filter((profile) => {
      if (args.role && !profile.roles.includes(args.role)) return false;
      if (args.city && profile.city !== args.city) return false;
      if (args.language && !profile.languages.includes(args.language)) return false;
      return true;
    });
  },
});

export const listFeaturedProfiles = query({
  args: { limit: v.optional(v.number()) },
  handler: async (ctx, args) => {
    const profiles = await ctx.db
      .query("profiles")
      .withIndex("by_isVerified", (q) => q.eq("isVerified", true))
      .take(args.limit ?? 5);
    return profiles;
  },
});

export const verifyProfile = mutation({
  args: { profileId: v.string(), isVerified: v.boolean() },
  handler: async (ctx, args) => {
    const user = await requireUser(ctx);
    if (user.userType !== "admin") throw new Error("Forbidden");

    const profile = await ctx.db.get(args.profileId as any);
    if (!profile) throw new Error("Profile not found");

    await ctx.db.patch(profile._id, { isVerified: args.isVerified, updatedAt: Date.now() });
    return profile._id;
  },
});
