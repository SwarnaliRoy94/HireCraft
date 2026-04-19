"use client";

import { ManageOnlineTestFlow } from "@/components/employer/manage-online-test-flow";
import { CandidateFooter } from "@/components/layout/candidate-footer";
import { CandidateTopbar } from "@/components/layout/candidate-topbar";
import { CandidateUserMenu } from "@/components/layout/candidate-user-menu";
import { useAuthGuard } from "@/hooks/use-auth-guard";
import { toDisplayNameFromEmail } from "@/lib/utils";
import { useAuthStore } from "@/store/auth-store";
import { useRouter } from "next/navigation";

export default function CreateTestPage() {
  const router = useRouter();
  const clearSession = useAuthStore((state) => state.clearSession);
  const { hydrated, session } = useAuthGuard("employer", "/login");
  const profileName = session?.name?.trim() || toDisplayNameFromEmail(session?.email, "Employer User");

  const handleLogout = () => {
    clearSession();
    router.replace("/login");
  };

  if (!hydrated || !session) {
    return null;
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#F3F4F6]">
      <CandidateTopbar
        title="Online Test"
        titleClassName="text-[16px] font-normal leading-[140%] tracking-[0px]"
        rightSlot={
          <CandidateUserMenu
            displayName={profileName}
            referenceLabel="Ref. ID - 16101121"
            avatarVariant="icon"
            onLogout={handleLogout}
          />
        }
      />

      <main className="mx-auto w-full max-w-[1440px] flex-1 px-4 py-10 md:px-8">
        <ManageOnlineTestFlow />
      </main>

      <CandidateFooter />
    </div>
  );
}
