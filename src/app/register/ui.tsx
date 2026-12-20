import { Fragment } from "react";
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

export function SummaryColumns({
  className,
  aside,
  children,
}: {
  className?: string;
  aside: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div data-wide className={cn("grid gap-10 lg:grid-cols-[minmax(0,1fr),18rem] lg:gap-8", className)}>
      <div className="min-w-0">{children}</div>
      <aside className="space-y-6 border-t border-gray-200 pt-6 lg:sticky lg:top-28 lg:self-start lg:border-l lg:border-t-0 lg:pl-8 lg:pt-0">
        {aside}
      </aside>
    </div>
  );
}

export function SummarySection({
  title,
  headingId,
  action,
  children,
}: {
  title: string;
  headingId?: string;
  action?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <section className="border-t border-gray-200 pt-6 first:border-t-0 first:pt-0">
      <div className="flex items-baseline justify-between gap-4">
        <h3 id={headingId} tabIndex={headingId ? -1 : undefined} className={cn(labelClass, "outline-none")}>
          {title}
        </h3>
        {action}
      </div>
      <div className="mt-4">{children}</div>
    </section>
  );
}

export function DetailList({ items }: { items: [string, React.ReactNode][] }) {
  return (
    <dl className="grid grid-cols-[5rem,minmax(0,1fr)] gap-x-3 gap-y-2 text-sm">
      {items.map(([term, detail]) => (
        <Fragment key={term}>
          <dt className="text-gray-500">{term}</dt>
          <dd className="min-w-0 break-words text-black">{detail}</dd>
        </Fragment>
      ))}
    </dl>
  );
}

export function FeeRow({ seats }: { seats: number }) {
  return (
    <div className="flex justify-between gap-4 border-t border-gray-200 pt-6 text-sm">
      <span className="font-semibold text-black">Fee</span>
      <span className="text-right text-black">
        <FeeSummary seats={seats} />
      </span>
    </div>
  );
}
