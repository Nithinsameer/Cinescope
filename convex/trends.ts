import { mutation, query } from "./_generated/server";
import { v } from "convex/values";
import { requireUser } from "./helpers";

export const getActiveTrendCard = query({
  args: {},
  handler: async (ctx) => {
    return await ctx.db.query("trendCards").withIndex("by_isActive", (q) => q.eq("isActive", true)).first();
  },
});

export const updateTrendCard = mutation({
  args: {
    title: v.string(),
    subtitle: v.string(),
    metricLabel: v.string(),
    metricValue: v.string(),
    sourceLabel: v.string(),
    region: v.string(),
    isActive: v.boolean(),
  },
  handler: async (ctx, args) => {
    const user = await requireUser(ctx);
    if (user.userType !== "admin") throw new Error("Forbidden");

    const active = await ctx.db.query("trendCards").withIndex("by_isActive", (q) => q.eq("isActive", true)).collect();
    await Promise.all(active.map((card) => ctx.db.patch(card._id, { isActive: false })));

    return await ctx.db.insert("trendCards", {
      ...args,
      updatedAt: Date.now(),
    });
  },
});
