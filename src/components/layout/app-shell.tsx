"use client";

import { Button } from "@/components/ui/button";
import { roleLabels } from "@/lib/constants";
import { useAuthStore } from "@/store/auth-store";
import { Role } from "@/types/exam";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ReactNode } from "react";

interface AppShellProps {
  role: Role;
  title: string;
  children: ReactNode;
}

export function AppShell({ role, title, children }: AppShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const clearSession = useAuthStore((state) => state.clearSession);

  const navItems =
    role === "employer"
      ? [
          { href: "/employer/dashboard", label: "Dashboard" },
          { href: "/employer/tests/new", label: "Create Test" },
        ]
      : [{ href: "/candidate/dashboard", label: "Dashboard" }];

  const handleLogout = () => {
    clearSession();
    router.replace("/" + role + "/login");
  };

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top,_#f0f9ff,_#f8fafc_45%)]">
      <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/90 backdrop-blur">
        <div className="mx-auto flex w-full max-w-6xl items-center justify-between px-4 py-3 md:px-6">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-sky-700">
              {roleLabels[role]} Panel
            </p>
            <h1 className="text-lg font-bold text-slate-900">{title}</h1>
          </div>
          <nav className="hidden items-center gap-2 md:flex">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={
                  "rounded-lg px-3 py-2 text-sm font-medium transition " +
                  (pathname.startsWith(item.href)
                    ? "bg-sky-100 text-sky-800"
                    : "text-slate-600 hover:bg-slate-100 hover:text-slate-900")
                }
              >
                {item.label}
              </Link>
            ))}
          </nav>
          <Button variant="ghost" onClick={handleLogout}>
            Logout
          </Button>
        </div>
      </header>
      <main className="mx-auto w-full max-w-6xl px-4 py-6 md:px-6 md:py-8">{children}</main>
    </div>
  );
}
