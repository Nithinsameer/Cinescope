import { anyApi } from "convex/server";

export const convexRefs = {
  users: {
    getCurrentUser: anyApi.users.getCurrentUser,
    completeOnboarding: anyApi.users.completeOnboarding,
  },
  profiles: {
    getMyProfile: anyApi.profiles.getMyProfile,
    getProfileById: anyApi.profiles.getProfileById,
    updateMyProfile: anyApi.profiles.updateMyProfile,
    listProfiles: anyApi.profiles.listProfiles,
    listFeaturedProfiles: anyApi.profiles.listFeaturedProfiles,
    verifyProfile: anyApi.profiles.verifyProfile,
  },
  projects: {
    createProject: anyApi.projects.createProject,
    updateProject: anyApi.projects.updateProject,
    getProjectById: anyApi.projects.getProjectById,
    listProjects: anyApi.projects.listProjects,
    listMyProjects: anyApi.projects.listMyProjects,
    applyToProject: anyApi.projects.applyToProject,
    listProjectApplicants: anyApi.projects.listProjectApplicants,
    updateApplicationStatus: anyApi.projects.updateApplicationStatus,
  },
  bookmarks: {
    toggleBookmark: anyApi.bookmarks.toggleBookmark,
    listMyBookmarkedProfiles: anyApi.bookmarks.listMyBookmarkedProfiles,
    listMyBookmarkedProjects: anyApi.bookmarks.listMyBookmarkedProjects,
  },
  learn: {
    listDepartments: anyApi.learn.listDepartments,
    getDepartmentDetail: anyApi.learn.getDepartmentDetail,
    listDepartmentResources: anyApi.learn.listDepartmentResources,
    createLearningResource: anyApi.learn.createLearningResource,
    updateLearningResource: anyApi.learn.updateLearningResource,
  },
  trends: {
    getActiveTrendCard: anyApi.trends.getActiveTrendCard,
    updateTrendCard: anyApi.trends.updateTrendCard,
  },
  ai: {
    runHelperPrompt: anyApi.ai.runHelperPrompt,
  },
};
