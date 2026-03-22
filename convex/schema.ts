import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  users: defineTable({
    clerkUserId: v.string(),
    name: v.string(),
    email: v.string(),
    imageUrl: v.optional(v.string()),
    userType: v.union(v.literal("crew"), v.literal("projectOwner"), v.literal("both"), v.literal("admin")),
    city: v.optional(v.string()),
    languages: v.optional(v.array(v.string())),
    primaryRole: v.optional(v.string()),
    experienceLevel: v.optional(v.string()),
    isOnboarded: v.boolean(),
    createdAt: v.number(),
  }).index("by_clerkUserId", ["clerkUserId"]).index("by_email", ["email"]),

  profiles: defineTable({
    userId: v.id("users"),
    headline: v.string(),
    bio: v.string(),
    roles: v.array(v.string()),
    skills: v.array(v.string()),
    city: v.string(),
    languages: v.array(v.string()),
    yearsExperience: v.optional(v.number()),
    availabilityStatus: v.optional(v.string()),
    portfolioLinks: v.array(v.string()),
    avatarStorageId: v.optional(v.id("_storage")),
    isVerified: v.boolean(),
    featuredRank: v.optional(v.number()),
    createdAt: v.number(),
    updatedAt: v.number(),
  }).index("by_userId", ["userId"]).index("by_city", ["city"]).index("by_isVerified", ["isVerified"]),

  projects: defineTable({
    ownerUserId: v.id("users"),
    title: v.string(),
    description: v.string(),
    city: v.string(),
    projectType: v.string(),
    genre: v.optional(v.string()),
    rolesNeeded: v.array(v.string()),
    budgetMin: v.optional(v.number()),
    budgetMax: v.optional(v.number()),
    startDate: v.optional(v.string()),
    endDate: v.optional(v.string()),
    contactPreference: v.optional(v.string()),
    status: v.union(v.literal("open"), v.literal("closed")),
    createdAt: v.number(),
    updatedAt: v.number(),
  }).index("by_ownerUserId", ["ownerUserId"]).index("by_status", ["status"]).index("by_city", ["city"]),

  projectApplications: defineTable({
    projectId: v.id("projects"),
    applicantUserId: v.id("users"),
    roleAppliedFor: v.string(),
    message: v.string(),
    status: v.union(v.literal("applied"), v.literal("shortlisted"), v.literal("rejected")),
    createdAt: v.number(),
    updatedAt: v.number(),
  })
    .index("by_projectId", ["projectId"])
    .index("by_projectId_applicantUserId_roleAppliedFor", ["projectId", "applicantUserId", "roleAppliedFor"]),

  bookmarks: defineTable({
    userId: v.id("users"),
    entityType: v.union(v.literal("profile"), v.literal("project")),
    entityId: v.string(),
    createdAt: v.number(),
  }).index("by_userId", ["userId"]).index("by_user_entity", ["userId", "entityType", "entityId"]),

  departments: defineTable({
    slug: v.string(),
    name: v.string(),
    description: v.string(),
    order: v.number(),
  }).index("by_slug", ["slug"]),

  learningResources: defineTable({
    departmentSlug: v.string(),
    title: v.string(),
    type: v.union(v.literal("article"), v.literal("youtube"), v.literal("website")),
    url: v.string(),
    sourceName: v.string(),
    description: v.optional(v.string()),
    sortOrder: v.number(),
    isPublished: v.boolean(),
  }).index("by_departmentSlug", ["departmentSlug"]),

  trendCards: defineTable({
    title: v.string(),
    subtitle: v.string(),
    metricLabel: v.string(),
    metricValue: v.string(),
    sourceLabel: v.string(),
    region: v.string(),
    updatedAt: v.number(),
    isActive: v.boolean(),
  }).index("by_isActive", ["isActive"]),
});
