export const analyticsEvents = {
  signInCompleted: "sign_in_completed",
  onboardingCompleted: "onboarding_completed",
  profileCompleted: "profile_completed",
  profileViewed: "profile_viewed",
  projectCreated: "project_created",
  projectApplied: "project_applied",
  applicantShortlisted: "applicant_shortlisted",
  bookmarkAdded: "bookmark_added",
  departmentOpened: "department_opened",
  learningResourceOpened: "learning_resource_opened",
  aiHelperUsed: "ai_helper_used",
} as const;

export function trackEvent(event: (typeof analyticsEvents)[keyof typeof analyticsEvents], payload?: Record<string, unknown>) {
  if (__DEV__) {
    console.log("[analytics]", event, payload ?? {});
  }
}
