import { PublicSocialAccount } from "./SocialPublicProfileModal";

export const SOCIAL_ACCOUNTS: Record<string, PublicSocialAccount> = {};

export function getAccountByUsername(_username: string): PublicSocialAccount | undefined {
  return undefined;
}

export function getBuilderCardByUsername(_username: string): {
  company: string;
  role: string;
  stage: string;
  techStack: string[];
  projects: { name: string; status: string; desc: string }[];
} | undefined {
  return undefined;
}
