import { Mail } from "lucide-react";
import Image from "next/image";

export function CandidateFooter() {
  return (
    <footer className="border-t border-[#AFC5DD] bg-[linear-gradient(180deg,#D4E4F3_0%,#C3D8ED_100%)] px-4 text-[#2D445B] md:px-8">
      <div className="mx-auto flex w-full max-w-[1440px] flex-wrap items-center justify-between gap-3">
        <div className="flex items-center">
          <Image
            src="/images/brand/hireCraftLogo.png"
            alt="Hire Craft"
            width={184}
            height={56}
            className="h-24 w-auto object-contain"
            loading="eager"
          />
        </div>
        <div
          className="flex flex-wrap items-center gap-4 text-[16px] font-medium leading-[150%] tracking-[0px] text-[#2D445B]"
          style={{ fontFamily: "var(--font-inter)" }}
        >
          <span className="inline-flex items-center gap-2">
            <Mail className="h-5 w-5" /> support@hirecraft.com
          </span>
        </div>
      </div>
    </footer>
  );
}
