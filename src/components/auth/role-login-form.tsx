"use client";

import { CandidateFooter } from "@/components/layout/candidate-footer";
import { CandidateTopbar } from "@/components/layout/candidate-topbar";
import { Input } from "@/components/ui/input";
import { useLoginMutation } from "@/lib/api/hooks";
import { loginSchema, type LoginSchema } from "@/lib/schemas";
import { useAuthStore } from "@/store/auth-store";
import { Role } from "@/types/exam";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { useForm } from "react-hook-form";

interface RoleLoginFormProps {
  role?: Role;
}

export function RoleLoginForm({ role }: RoleLoginFormProps) {
  const router = useRouter();
  const setSession = useAuthStore((state) => state.setSession);
  const existingSession = useAuthStore((state) => state.session);
  const hydrated = useAuthStore((state) => state.hydrated);
  const loginMutation = useLoginMutation();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginSchema>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const onSubmit = handleSubmit(async (values) => {
    const session = await loginMutation.mutateAsync({ ...values, role });
    setSession(session);
    router.replace(session.role === "employer" ? "/employer/dashboard" : "/candidate/dashboard");
  });

  useEffect(() => {
    if (!hydrated || !existingSession) return;
    if (role && existingSession.role !== role) return;

    router.replace(existingSession.role === "employer" ? "/employer/dashboard" : "/candidate/dashboard");
  }, [existingSession, hydrated, role, router]);

  const shouldHideLoginForm = hydrated && existingSession && (!role || existingSession.role === role);
  if (shouldHideLoginForm) return null;

  return (
    <div className="flex min-h-screen flex-col bg-[#f2f3f6]">
      <CandidateTopbar
        title="Akij Resource"
        titleClassName="text-[24px] font-semibold leading-[130%] tracking-[0]"
      />

      <main className="flex flex-1 items-center justify-center px-4 py-10">
        <div className="w-full max-w-[571px]">
          <h2 className="mb-8 text-center text-[24px] font-semibold leading-[130%] tracking-[0] text-[#334155]">
            Sign In
          </h2>

          <div className="w-full rounded-[16px] border border-[#E5E7EB] bg-white px-8 pt-8 pb-10 shadow-sm md:h-[373px]">
            <form className="flex flex-col gap-[10px]" onSubmit={onSubmit}>
            <Input
              label="Email"
              wrapperClassName="space-y-0"
              labelClassName="mb-[10px] block text-[14px] font-medium leading-[150%] tracking-[0px] text-[#334155]"
              type="email"
              placeholder="Your primary email address"
              error={errors.email?.message}
              className="h-12 rounded-xl border-[#d8dee6] bg-[#fbfbfc] text-[#334155] placeholder:text-[14px] placeholder:font-normal placeholder:leading-[150%] placeholder:tracking-[0px] placeholder:text-[#94A3B8]"
              {...register("email")}
            />
            <Input
              label="Password"
              wrapperClassName="space-y-0"
              labelClassName="mb-[10px] block text-[14px] font-medium leading-[150%] tracking-[0px] text-[#334155]"
              type="password"
              placeholder="Enter your password"
              error={errors.password?.message}
              className="h-12 rounded-xl border-[#d8dee6] bg-[#fbfbfc] text-[#334155] placeholder:text-[14px] placeholder:font-normal placeholder:leading-[150%] placeholder:tracking-[0px] placeholder:text-[#94A3B8]"
              {...register("password")}
            />

              <div className="text-right">
                <button
                  type="button"
                  className="text-[14px] font-medium leading-[150%] tracking-[0px] text-[#334155]"
                >
                  Forget Password?
                </button>
              </div>

              {loginMutation.error ? (
                <p className="text-sm text-rose-600">{loginMutation.error.message}</p>
              ) : null}

              <button
                type="submit"
                disabled={loginMutation.isPending}
                className="mt-7 h-12 w-full rounded-xl bg-[#6633FF] text-base font-semibold text-white transition hover:brightness-95 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loginMutation.isPending ? "Submitting..." : "Submit"}
              </button>
            </form>
          </div>
        </div>
      </main>

      <CandidateFooter />
    </div>
  );
}
