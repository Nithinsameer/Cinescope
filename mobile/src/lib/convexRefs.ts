type ConvexRef = any;

const q = (name: string): ConvexRef => ({ _functionName: name, _type: "query", _visibility: "public" });
const m = (name: string): ConvexRef => ({ _functionName: name, _type: "mutation", _visibility: "public" });
const a = (name: string): ConvexRef => ({ _functionName: name, _type: "action", _visibility: "public" });

export const convexRefs = {
  users: {
    getCurrentUser: q("users:getCurrentUser"),
    completeOnboarding: m("users:completeOnboarding"),
  },
  profiles: {
    getMyProfile: q("profiles:getMyProfile"),
    getProfileById: q("profiles:getProfileById"),
    updateMyProfile: m("profiles:updateMyProfile"),
    listProfiles: q("profiles:listProfiles"),
    listFeaturedProfiles: q("profiles:listFeaturedProfiles"),
    verifyProfile: m("profiles:verifyProfile"),
  },
  projects: {
    createProject: m("projects:createProject"),
    updateProject: m("projects:updateProject"),
    getProjectById: q("projects:getProjectById"),
    listProjects: q("projects:listProjects"),
    listMyProjects: q("projects:listMyProjects"),
    applyToProject: m("projects:applyToProject"),
    listProjectApplicants: q("projects:listProjectApplicants"),
    updateApplicationStatus: m("projects:updateApplicationStatus"),
  },
  bookmarks: {
    toggleBookmark: m("bookmarks:toggleBookmark"),
    listMyBookmarkedProfiles: q("bookmarks:listMyBookmarkedProfiles"),
    listMyBookmarkedProjects: q("bookmarks:listMyBookmarkedProjects"),
  },
  learn: {
    listDepartments: q("learn:listDepartments"),
    getDepartmentDetail: q("learn:getDepartmentDetail"),
    listDepartmentResources: q("learn:listDepartmentResources"),
    createLearningResource: m("learn:createLearningResource"),
    updateLearningResource: m("learn:updateLearningResource"),
  },
  trends: {
    getActiveTrendCard: q("trends:getActiveTrendCard"),
    updateTrendCard: m("trends:updateTrendCard"),
  },
  ai: {
    runHelperPrompt: a("ai:runHelperPrompt"),
  },
};
