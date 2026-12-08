import { PublicSocialAccount } from "./SocialPublicProfileModal";

export const SOCIAL_ACCOUNTS: Record<string, PublicSocialAccount> = {};

export function getAccountByUsername(_username?: string): PublicSocialAccount | null {
  return null;
}

export function getBuilderCardByUsername(_username?: string) {
  return {
    isPublicBuilder: false,
    verifiedBadge: "",
    headline: "",
    startupName: "",
    role: "",
    stage: "",
    techStack: [] as string[],
    superpowers: [] as string[],
    lookingFor: [] as string[],
  };
}
