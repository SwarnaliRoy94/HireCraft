"use client";

import Link from "next/link";
import type { MouseEventHandler } from "react";

interface BackToDashboardButtonProps {
  className?: string;
  href?: string;
  label?: string;
  onClick?: MouseEventHandler<HTMLAnchorElement>;
}

export function BackToDashboardButton({
  className = "",
  href = "/candidate/dashboard",
  label = "Back to Dashboard",
  onClick,
}: BackToDashboardButtonProps) {
  return (
    <Link
      href={href}
      onClick={onClick}
      className={
        "inline-flex h-[48px] items-center justify-center rounded-xl border border-[#D5E1EE] bg-white px-6 text-[16px] font-semibold leading-[150%] tracking-[0px] align-middle text-[#2D445B] " +
        className
      }
      style={{ fontFamily: "var(--font-inter)" }}
    >
      {label}
    </Link>
  );
}
