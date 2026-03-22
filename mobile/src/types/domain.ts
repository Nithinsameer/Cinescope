export type UserType = "crew" | "projectOwner" | "both" | "admin";

export type AppUser = {
  _id?: string;
  clerkUserId: string;
  name: string;
  email: string;
  imageUrl?: string;
  userType: UserType;
  city?: string;
  languages?: string[];
  primaryRole?: string;
  experienceLevel?: string;
  isOnboarded: boolean;
};

export type Profile = {
  _id: string;
  userId: string;
  headline: string;
  bio: string;
  roles: string[];
  skills: string[];
  city: string;
  languages: string[];
  yearsExperience?: number;
  availabilityStatus?: string;
  portfolioLinks: string[];
  isVerified?: boolean;
};

export type Project = {
  _id: string;
  title: string;
  description: string;
  city: string;
  projectType: string;
  rolesNeeded: string[];
  status: "open" | "closed";
  genre?: string;
};
