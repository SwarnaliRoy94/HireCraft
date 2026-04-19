import Image from "next/image";

interface EmptyStateCardProps {
  imageSrc: string;
  imageAlt: string;
  title: string;
  description: string;
}

export function EmptyStateCard({ imageSrc, imageAlt, title, description }: EmptyStateCardProps) {
  return (
    <div className="rounded-2xl border border-[#E5E7EB] bg-[#F8FAFC] px-6 py-12 md:px-10 md:py-14">
      <div className="mx-auto flex max-w-[760px] flex-col items-center text-center">
        <Image src={imageSrc} alt={imageAlt} width={126} height={126} className="h-[126px] w-[126px]" />
        <h3
          className="mt-4 text-center text-[20px] font-semibold leading-[140%] tracking-[0px] text-[#334155]"
          style={{ fontFamily: "var(--font-inter)" }}
        >
          {title}
        </h3>
        <p
          className="mt-2 text-center text-[14px] font-normal leading-[140%] tracking-[0px] text-[#64748B]"
          style={{ fontFamily: "var(--font-inter)" }}
        >
          {description}
        </p>
      </div>
    </div>
  );
}
