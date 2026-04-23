"use client";

import { cn } from "@/lib/utils";
import { ChevronDown, UserCircle2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";

interface CandidateUserMenuProps {
  displayName: string;
  referenceLabel: string;
  onLogout: () => void;
  avatarVariant?: "icon" | "circle";
  className?: string;
}

export function CandidateUserMenu({
  displayName,
  referenceLabel,
  onLogout,
  avatarVariant = "icon",
  className,
}: CandidateUserMenuProps) {
  const [isOpen, setIsOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!isOpen) return;

    const handlePointerDown = (event: MouseEvent) => {
      if (!menuRef.current?.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handlePointerDown);
    return () => document.removeEventListener("mousedown", handlePointerDown);
  }, [isOpen]);

  return (
    <div ref={menuRef} className={cn("relative", className)}>
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        className="flex items-center gap-2 text-[#6E85A0]"
      >
        {avatarVariant === "icon" ? (
          <UserCircle2 className="h-8 w-8 text-[#A8BDD4]" />
        ) : (
          <div className="h-8 w-8 rounded-full bg-[#B9CCE0]" />
        )}
        <div className="text-left leading-tight">
          <p
            className="text-[14px] font-semibold leading-[140%] tracking-[0px] text-[#2D445B]"
            style={{ fontFamily: "var(--font-inter)" }}
          >
            {displayName}
          </p>
          <p
            className="text-[12px] font-medium leading-[150%] tracking-[0px] text-[#6E85A0]"
            style={{ fontFamily: "var(--font-inter)" }}
          >
            {referenceLabel}
          </p>
        </div>
        <ChevronDown className={cn("ml-1 h-4 w-4 transition-transform", isOpen && "rotate-180")} />
      </button>

      {isOpen ? (
        <div className="absolute right-0 top-full z-30 mt-2 w-[180px] rounded-xl border border-[#D5E1EE] bg-white p-2 shadow-lg">
          <button
            type="button"
            onClick={() => {
              setIsOpen(false);
              onLogout();
            }}
            className="w-full rounded-lg px-3 py-2 text-left text-[14px] font-medium text-[#2D445B] hover:bg-[#F7FAFF]"
            style={{ fontFamily: "var(--font-inter)" }}
          >
            Logout
          </button>
        </div>
      ) : null}
    </div>
  );
}
