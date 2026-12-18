import Image from "next/image";
import { CONFERENCE } from "@/config/features";
import { textLink } from "./ui";

const basePath = process.env.NEXT_PUBLIC_BASE_PATH || "";

export default function RegisterShell({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}) {
  return (
    <main className="min-h-screen bg-white">
      <div className="relative flex h-[50vh] w-full items-center justify-center overflow-hidden md:h-[60vh]">
        <div className="absolute inset-0 z-10 bg-[#17324D]/40" />
        <div className="absolute inset-0 z-20 bg-black/30" />
        <div className="absolute inset-0">
          <Image
            src={`${basePath}/registrationBg.jpg`}
            alt=""
            fill
            priority
            quality={100}
            className="object-cover"
          />
        </div>
        <div className="relative z-30 px-4 text-center">
          <h1 className="animate-fade-in-down text-4xl font-bold uppercase tracking-[0.08em] text-white md:text-5xl lg:text-6xl">
            {title}
          </h1>
          {subtitle && (
            <p className="animate-fade-in mt-4 text-sm font-semibold uppercase tracking-[0.2em] text-white/80 md:text-base">
              {subtitle}
            </p>
          )}
        </div>
      </div>

      <div className="mx-auto w-full max-w-3xl px-6 py-16 lg:has-[[data-wide]]:max-w-7xl">
        {children}
        <p className="mt-10 text-sm text-gray-600">
          Please contact{" "}
          <a href={`mailto:${CONFERENCE.email}`} className={textLink}>
            {CONFERENCE.email}
          </a>{" "}
          with any questions.
        </p>
      </div>
    </main>
  );
}
