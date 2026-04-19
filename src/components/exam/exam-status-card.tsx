import { cn } from "@/lib/utils";
import Image from "next/image";
import { ReactNode } from "react";

interface ExamStatusCardProps {
  iconSrc: string;
  iconAlt: string;
  title: string;
  message: string;
  action?: ReactNode;
  cardClassName?: string;
  contentClassName?: string;
}

export function ExamStatusCard({
  iconSrc,
  iconAlt,
  title,
  message,
  action,
  cardClassName,
  contentClassName,
}: ExamStatusCardProps) {
  return (
    <div className={cn("rounded-3xl border bg-white px-6 py-10 md:px-10", cardClassName)}>
      <div className={cn("mx-auto flex flex-col items-center text-center", contentClassName)}>
        <Image src={iconSrc} alt={iconAlt} width={64} height={64} className="h-16 w-16" />
        <h2
          className="mt-4 text-center text-[20px] font-semibold leading-[100%] tracking-[0px] text-[#334155]"
          style={{ fontFamily: "var(--font-inter)" }}
        >
          {title}
        </h2>
        <p
          className="mt-3 text-center text-[16px] font-normal leading-[100%] tracking-[0px] text-[#64748B]"
          style={{ fontFamily: "var(--font-inter)" }}
        >
          {message}
        </p>
        {action ? <div className="mt-8">{action}</div> : null}
      </div>
    </div>
  );
}
