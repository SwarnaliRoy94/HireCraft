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
    <header className="h-20 border-b border-[#B7CBE0] bg-[linear-gradient(180deg,#DCE9F6_0%,#CFE0F1_100%)] backdrop-blur">
      <div className="mx-auto flex h-full w-full max-w-[1440px] items-center px-4 md:px-8">
        <div className="flex w-[184px] items-center">
          <Image
            src="/images/brand/hireCraftLogo.png"
            alt="Hire Craft"
            width={184}
            height={58}
            className="block h-24 w-auto object-contain object-left"
            loading="eager"
          />
        </div>

        <h1 className={cn("flex-1 text-center text-[#2D445B]", titleClassName)} style={{ fontFamily: "var(--font-inter)" }}>
          {title}
        </h1>

        <div className="flex w-[184px] items-center justify-end">{rightSlot ?? <div className="w-[184px]" />}</div>
      </div>
    </header>
  );
}
