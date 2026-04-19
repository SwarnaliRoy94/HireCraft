import { cn } from "@/lib/utils";
import Image from "next/image";
import { ReactNode } from "react";

interface CandidateTopbarProps {
  title: string;
  titleClassName?: string;
  rightSlot?: ReactNode;
}

export function CandidateTopbar({ title, titleClassName, rightSlot }: CandidateTopbarProps) {
  return (
    <header className="h-20 border-b border-[#E5E7EB] bg-white">
      <div className="mx-auto flex h-full w-full max-w-[1440px] items-center px-4 md:px-8">
        <div className="w-[190px]">
          <Image
            src="/images/brand/akij-resource-white.png"
            alt="Akij Resource"
            width={184}
            height={56}
            className="h-auto w-[150px] object-contain"
            priority
          />
        </div>

        <h1 className={cn("flex-1 text-center text-[#334155]", titleClassName)} style={{ fontFamily: "var(--font-inter)" }}>
          {title}
        </h1>

        {rightSlot ?? <div className="w-[190px]" />}
      </div>
    </header>
  );
}
