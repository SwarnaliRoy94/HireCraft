"use client";

import { useAuthStore } from "@/store/auth-store";
import { Role } from "@/types/exam";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

export function useAuthGuard(expectedRole: Role, redirectTo: string) {
  const router = useRouter();
  const rawSession = useAuthStore((state) => state.session);
  const hydrated = useAuthStore((state) => state.hydrated);
  const session = rawSession?.role === expectedRole ? rawSession : null;

  useEffect(() => {
    if (!hydrated) return;

    if (!rawSession) {
      router.replace(redirectTo);
      return;
    }

    if (rawSession.role !== expectedRole) {
      router.replace(redirectTo);
    }
  }, [expectedRole, hydrated, redirectTo, router, rawSession]);

  return { session, hydrated };
}
