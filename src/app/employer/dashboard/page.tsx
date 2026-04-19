"use client";

import { CandidateFooter } from "@/components/layout/candidate-footer";
import { EmptyStateCard } from "@/components/layout/empty-state-card";
import { CandidateTopbar } from "@/components/layout/candidate-topbar";
import { CandidateUserMenu } from "@/components/layout/candidate-user-menu";
import { useAuthGuard } from "@/hooks/use-auth-guard";
import { useEmployerExamsQuery } from "@/lib/api/hooks";
import { toDisplayNameFromEmail } from "@/lib/utils";
import { useAuthStore } from "@/store/auth-store";
import { ChevronDown, ChevronLeft, ChevronRight, FileText, MapPin, Users } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

export default function EmployerDashboardPage() {
  const router = useRouter();
  const clearSession = useAuthStore((state) => state.clearSession);
  const { hydrated, session } = useAuthGuard("employer", "/login");
  const examsQuery = useEmployerExamsQuery();

  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [testsPerPage, setTestsPerPage] = useState(8);

  const pageSizeOptions = [2, 4, 8];
  const exams = examsQuery.data ?? [];
  const normalizedSearchTerm = searchTerm.trim().toLowerCase();
  const filteredExams = exams.filter((exam) => exam.title.toLowerCase().includes(normalizedSearchTerm));
  const totalPages = Math.max(1, Math.ceil(filteredExams.length / testsPerPage));
  const safeCurrentPage = Math.min(currentPage, totalPages);
  const startIndex = (safeCurrentPage - 1) * testsPerPage;
  const paginatedExams = filteredExams.slice(startIndex, startIndex + testsPerPage);
  const profileName = session?.name?.trim() || toDisplayNameFromEmail(session?.email, "Employer User");
  const showNoOnlineTestsState = !examsQuery.isLoading && exams.length === 0;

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
        title="Dashboard"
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
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <h2
            className="text-[24px] font-semibold leading-[130%] tracking-[0px] text-[#334155]"
            style={{ fontFamily: "var(--font-inter)" }}
          >
            Online Tests
          </h2>

          <div className="flex w-full flex-1 flex-wrap items-center justify-end gap-4">
            <div className="w-full max-w-[640px] rounded-xl bg-[linear-gradient(90deg,#A086F7_0%,#ECDBFF_33%,#BAA9F2_66%,#B199FF_100%)] p-[1px] shadow-[2px_2px_6px_rgba(73,123,241,0.24)]">
              <div className="flex h-12 items-center rounded-[11px] bg-white px-4">
                <input
                  type="text"
                  placeholder="search by exam title"
                  value={searchTerm}
                  onChange={(event) => {
                    setSearchTerm(event.target.value);
                    setCurrentPage(1);
                  }}
                  className="w-full bg-transparent text-[12px] font-normal leading-[100%] tracking-[0px] text-[#334155] placeholder:text-[#94A3B8] outline-none"
                  style={{ fontFamily: "var(--font-inter)" }}
                />
                <button type="button" className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-[#EDE9FE]">
                  <Image
                    src="/images/elements/ai-search-02.png"
                    alt="Search"
                    width={16}
                    height={16}
                    className="h-4 w-4"
                  />
                </button>
              </div>
            </div>

            <Link
              href="/employer/tests/new"
              className="inline-flex h-[40px] min-w-[180px] items-center justify-center rounded-xl bg-[#6633FF] px-6 align-middle text-[16px] font-semibold leading-[150%] tracking-[0px] text-white"
              style={{ fontFamily: "var(--font-inter)" }}
            >
              Create Online Test
            </Link>
          </div>
        </div>

        {showNoOnlineTestsState ? (
          <EmptyStateCard
            imageSrc="/images/elements/empty-state-online-test.png"
            imageAlt="No online tests"
            title="No Online Test Available"
            description="Currently, there are no online tests available. Please check back later for updates."
          />
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {paginatedExams.map((exam) => (
              <div key={exam.id} className="rounded-2xl border border-[#E5E7EB] bg-white px-5 py-4">
                <h3
                  className="mb-4 text-[20px] font-semibold leading-[140%] tracking-[0px] text-[#334155]"
                  style={{ fontFamily: "var(--font-inter)" }}
                >
                  {exam.title}
                </h3>

                <div
                  className="mb-4 flex flex-wrap items-center gap-x-7 gap-y-2 text-[14px] font-normal leading-[150%] tracking-[0px] text-[#64748B]"
                  style={{ fontFamily: "var(--font-inter)" }}
                >
                  <span className="inline-flex items-center gap-2">
                    <Users className="h-4 w-4" />
                    Candidates:
                    <strong className="text-[14px] font-medium leading-[150%] tracking-[0px] text-[#334155]">
                      {exam.candidates.toLocaleString()}
                    </strong>
                  </span>
                  <span className="inline-flex items-center gap-2">
                    <FileText className="h-4 w-4" />
                    Question Set:
                    <strong className="text-[14px] font-medium leading-[150%] tracking-[0px] text-[#334155]">
                      {exam.questionSets}
                    </strong>
                  </span>
                  <span className="inline-flex items-center gap-2">
                    <MapPin className="h-4 w-4" />
                    Exam Slots:
                    <strong className="text-[14px] font-medium leading-[150%] tracking-[0px] text-[#334155]">
                      {exam.examSlots}
                    </strong>
                  </span>
                </div>

                <button
                  type="button"
                  aria-disabled="true"
                  className="inline-flex h-[40px] min-w-[160px] items-center justify-center rounded-xl border border-[#8B5CF6] px-4 align-middle whitespace-nowrap text-[14px] font-semibold leading-[140%] tracking-[0px] text-[#6633FF]"
                  style={{ fontFamily: "var(--font-inter)", fontStyle: "normal" }}
                >
                  View Candidates
                </button>
              </div>
            ))}
          </div>
        )}

        {filteredExams.length > 0 && !showNoOnlineTestsState ? (
          <div className="mt-5 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setCurrentPage((prev) => Math.max(1, Math.min(prev, totalPages) - 1))}
                disabled={safeCurrentPage === 1}
                className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-[#E5E7EB] bg-white text-[#94A3B8] disabled:cursor-not-allowed disabled:opacity-50"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <span className="inline-flex h-8 min-w-8 items-center justify-center text-[14px] font-medium text-[#334155]">
                {safeCurrentPage}
              </span>
              <span className="text-[13px] text-[#64748B]">/ {totalPages}</span>
              <button
                type="button"
                onClick={() => setCurrentPage((prev) => Math.min(totalPages, Math.min(prev, totalPages) + 1))}
                disabled={safeCurrentPage === totalPages}
                className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-[#E5E7EB] bg-white text-[#64748B] disabled:cursor-not-allowed disabled:opacity-50"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>

            <div className="flex items-center gap-3 text-[14px] text-[#64748B]">
              <span
                className="text-[16px] font-medium leading-[160%] tracking-[0px] text-[#666666]"
                style={{ fontFamily: "var(--font-inter)" }}
              >
                Online Test Per Page
              </span>
              <label className="relative inline-flex h-8 min-w-[56px] items-center rounded-md border border-[#E5E7EB] bg-white px-2 text-[#334155]">
                <select
                  value={testsPerPage}
                  onChange={(event) => {
                    setTestsPerPage(Number(event.target.value));
                    setCurrentPage(1);
                  }}
                  className="h-full w-full appearance-none bg-transparent pr-4 text-[14px] text-[#334155] outline-none"
                >
                  {pageSizeOptions.map((size) => (
                    <option key={size} value={size}>
                      {size}
                    </option>
                  ))}
                </select>
                <ChevronDown className="pointer-events-none absolute right-2 h-3 w-3 text-[#64748B]" />
              </label>
            </div>
          </div>
        ) : null}
      </main>

      <CandidateFooter />
    </div>
  );
}
