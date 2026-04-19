"use client";

import { UserSession } from "@/types/exam";
import { create } from "zustand";
import { persist } from "zustand/middleware";

interface AuthState {
  session: UserSession | null;
  hydrated: boolean;
  setSession: (session: UserSession) => void;
  clearSession: () => void;
  setHydrated: (hydrated: boolean) => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      session: null,
      hydrated: false,
      setSession: (session) => set({ session }),
      clearSession: () => set({ session: null }),
      setHydrated: (hydrated) => set({ hydrated }),
    }),
    {
      name: "hire-craft-auth-session",
      onRehydrateStorage: () => (state) => {
        state?.setHydrated(true);
      },
    },
  ),
);
