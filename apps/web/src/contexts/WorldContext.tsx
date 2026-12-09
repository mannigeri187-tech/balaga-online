import React, { createContext, useContext, useState, useEffect } from "react";
import { WORLDS, WorldType } from "@platform/config";
import { SocialProfile, FounderProfile, WorldContextState } from "@platform/shared-types";
import { useAuth } from "./AuthContext";

const WorldContext = createContext<WorldContextState | undefined>(undefined);

const LOCAL_STORAGE_KEY = "balaga_active_world";

export const WorldProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { account } = useAuth();
  const realName = account?.fullName || account?.email?.split("@")[0] || "Member";
  const realHandle = (account?.email?.split("@")[0] || "member").replace(/[^a-zA-Z0-9_]/g, "_").toLowerCase();

  const [activeWorld, setActiveWorld] = useState<WorldType>(() => {
    const saved = localStorage.getItem(LOCAL_STORAGE_KEY) || localStorage.getItem("vanguard_active_world");
    return saved === WORLDS.SOCIALIZING || saved === WORLDS.FOUNDERS
      ? (saved as WorldType)
      : WORLDS.SOCIALIZING;
  });

  const socialProfile: SocialProfile | null = {
    id: account?.id || "00000000-0000-0000-0000-000000000000",
    accountId: account?.id || "00000000-0000-0000-0000-000000000000",
    username: realHandle,
    displayName: realName,
    bio: "",
    interests: [],
    hobbies: [],
    languages: [],
    broadLocation: "",
    allowDmsFrom: "everyone",
    showActivityStatus: true,
    isPrivate: false,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  const founderProfile: FounderProfile | null = {
    id: account?.id || "00000000-0000-0000-0000-000000000000",
    accountId: account?.id || "00000000-0000-0000-0000-000000000000",
    username: realHandle,
    displayName: realName,
    headline: "",
    bio: "",
    skills: [],
    interests: [],
    experienceYears: 0,
    roles: [],
    availability: "full_time",
    workPreference: "remote",
    broadLocation: "",
    portfolioUrl: "",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    localStorage.setItem(LOCAL_STORAGE_KEY, activeWorld);
  }, [activeWorld]);

  const switchWorld = (world: WorldType) => {
    if (world !== activeWorld) {
      setIsLoading(true);
      setActiveWorld(world);
      setTimeout(() => setIsLoading(false), 150);
    }
  };

  return (
    <WorldContext.Provider
      value={{
        activeWorld,
        switchWorld,
        hasSocialProfile: !!socialProfile,
        hasFounderProfile: !!founderProfile,
        socialProfile,
        founderProfile,
        isLoading,
      }}
    >
      {children}
    </WorldContext.Provider>
  );
};

export const useWorld = (): WorldContextState => {
  const context = useContext(WorldContext);
  if (!context) {
    throw new Error("useWorld must be used within a WorldProvider");
  }
  return context;
};
