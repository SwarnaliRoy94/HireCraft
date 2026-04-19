import { Mail, Phone } from "lucide-react";
import Image from "next/image";

export function CandidateFooter() {
  return (
    <footer className="bg-[#130B2C] px-4 py-5 text-white md:px-8">
      <div className="mx-auto flex w-full max-w-[1440px] flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <p
            className="align-middle text-[20px] font-normal leading-[130%] tracking-[0px] text-white"
            style={{ fontFamily: "var(--font-inter)" }}
          >
            Powered by
          </p>
          <Image
            src="/images/brand/akij-resource-white.png"
            alt="Akij Resource"
            width={184}
            height={56}
            className="h-auto w-[120px] object-contain brightness-0 invert"
          />
        </div>
        <div
          className="flex flex-wrap items-center gap-4 text-[16px] font-medium leading-[150%] tracking-[0px] text-white"
          style={{ fontFamily: "var(--font-inter)" }}
        >
          <span>Helpline</span>
          <span className="inline-flex items-center gap-2">
            <Phone className="h-5 w-5" /> +88 011020202505
          </span>
          <span className="inline-flex items-center gap-2">
            <Mail className="h-5 w-5" /> support@akij.work
          </span>
        </div>
      </div>
    </footer>
  );
}
