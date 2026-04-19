interface SaveContinueButtonProps {
  className?: string;
  label?: string;
  type?: "button" | "submit" | "reset";
  disabled?: boolean;
  onClick?: () => void;
}

export function SaveContinueButton({
  className = "",
  label = "Save & Continue",
  type = "button",
  disabled = false,
  onClick,
}: SaveContinueButtonProps) {
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={
        "inline-flex items-center justify-center rounded-xl bg-[#4F637C] text-[16px] font-semibold leading-[150%] tracking-[0px] text-white disabled:cursor-not-allowed disabled:opacity-60 " +
        className
      }
      style={{ fontFamily: "var(--font-inter)" }}
    >
      {label}
    </button>
  );
}
