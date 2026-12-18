import { ChevronDown } from "lucide-react";
import { estimatedFee, feeBreakdown } from "@/config/registration";
import { cn } from "@/lib/utils";

export const inputClass =
  "h-11 w-full border border-gray-300 bg-white px-3 text-sm text-black transition-colors placeholder:text-gray-400 focus:border-[#4A90E2] focus:outline-none focus:ring-1 focus:ring-[#4A90E2] aria-[invalid=true]:border-red-600";

export const primaryButton =
  "inline-flex items-center justify-center bg-[#4A90E2] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#357ABD] disabled:cursor-not-allowed disabled:opacity-60";

export const secondaryButton =
  "inline-flex items-center justify-center border border-gray-300 bg-white px-6 py-3 text-sm text-black transition-colors hover:border-[#4A90E2] hover:text-[#4A90E2] disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:border-gray-300 disabled:hover:text-black";

export const textLink = "text-[#4A90E2] hover:text-[#357ABD]";

export const headingClass = "text-xl font-bold text-black outline-none md:text-2xl";

export const labelClass = "text-xs font-semibold uppercase tracking-[0.15em] text-gray-500";

export function Panel({ className, children }: { className?: string; children: React.ReactNode }) {
  return <div className={cn("border border-gray-200 bg-white p-6 md:p-10", className)}>{children}</div>;
}

export function SelectInput({ className, children, ...props }: React.ComponentProps<"select">) {
  return (
    <div className="relative">
      <select {...props} className={cn(inputClass, "appearance-none pr-9", className)}>
        {children}
      </select>
      <ChevronDown
        aria-hidden="true"
        className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-500"
      />
    </div>
  );
}

export function FeeSummary({ seats }: { seats: number }) {
  return (
    <>
      {estimatedFee(seats)}, paid at the conference
      <span className="block text-gray-500">{feeBreakdown(seats)}</span>
    </>
  );
}
