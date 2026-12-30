"use client";

import { Button } from "@/components/ui/button";
import { AnimateOnScroll } from "@/lib/ScrollUtils";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import Image from "next/image";
import { CONFERENCE } from "@/config/features";
import PhotoTile from "@/components/PhotoTile";
import { useRegistrationOpen } from "@/components/RegistrationStatus";

const SCHEDULE = [
  { time: "8:30 – 9:00", event: "Opening Ceremony" },
  { time: "9:00 – 10:30", event: "First Committee Session" },
  { time: "10:30 – 10:45", event: "Break" },
  { time: "10:45 – 12:00", event: "Second Committee Session" },
  { time: "12:00 – 1:00", event: "Lunch" },
  { time: "1:00 – 3:30", event: "Third Committee Session" },
  { time: "3:45 – 4:15", event: "Closing Ceremony" },
];

const textLink = "text-[#4A90E2] hover:text-[#357ABD]";

function SectionHeading({ children }: { children: React.ReactNode }) {
  return (
    <h2 className="text-center text-2xl font-bold uppercase tracking-[0.1em] text-black md:text-3xl">
      {children}
    </h2>
  );
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="grid grid-cols-[7rem,minmax(0,1fr)] gap-x-6 py-4 sm:grid-cols-[10rem,minmax(0,1fr)]">
      <dt className="font-bold tabular-nums">{label}</dt>
      <dd>{children}</dd>
    </div>
  );
}

export default function EventInfoContent() {
  const registrationOpen = useRegistrationOpen();
  return (
    <main className="min-h-screen bg-white">
      <div className="relative flex h-[60vh] w-full items-center justify-center overflow-hidden">
        <div className="absolute inset-0 z-10 bg-[#17324D]/40"></div>
        <div className="absolute inset-0 z-20 bg-black/30"></div>

        <div className="absolute inset-0">
          <Image
            src="/infoBg.jpg"
            alt=""
            fill
            className="object-cover"
            quality={100}
            priority
          />
        </div>

        <div className="relative z-30 px-4 text-center">
          <h1 className="animate-fade-in-down text-4xl font-bold uppercase tracking-[0.08em] text-white md:text-5xl lg:text-6xl">
            Event Information
          </h1>
          <p className="animate-fade-in mt-4 text-sm font-semibold uppercase tracking-[0.2em] text-white/80 md:text-base">
            {CONFERENCE.name}
          </p>
        </div>
      </div>

      <div className="mx-auto max-w-4xl px-6">
        <section className="grid gap-4 border-b border-gray-200 py-16 sm:grid-cols-2">
          <AnimateOnScroll>
            <PhotoTile
              href="https://www.google.com/maps/place/Noble+and+Greenough+School/@42.2475,-71.1723,15z"
              target="_blank"
              rel="noopener noreferrer"
              image="/background.jpg"
              imagePosition="58% center"
              title="Location"
              subtitle={
                <>
                  Noble and Greenough School
                  <br />
                  10 Campus Drive
                  <br />
                  Dedham, MA 02026
                </>
              }
              footer="View on Google Maps"
            />
          </AnimateOnScroll>

          <AnimateOnScroll>
            <PhotoTile
              href={`mailto:${CONFERENCE.email}`}
              image="/registrationBg.jpg"
              title="Contact"
              subtitle={
                <>
                  Email: NGMUN@nobles.edu
                  <br />
                  All correspondence should be directed to this address
                </>
              }
              footer="Send us an email"
            />
          </AnimateOnScroll>
        </section>

        <section className="border-b border-gray-200 py-16">
          <AnimateOnScroll>
            <SectionHeading>Conference Schedule</SectionHeading>
            <dl className="mx-auto mt-8 max-w-xl divide-y divide-gray-200 text-black">
              {SCHEDULE.map(({ time, event }) => (
                <Row key={time} label={time}>
                  {event}
                </Row>
              ))}
            </dl>
          </AnimateOnScroll>
        </section>

        <section className="border-b border-gray-200 py-16">
          <AnimateOnScroll>
            <SectionHeading>Key Dates</SectionHeading>
            <dl className="mx-auto mt-8 max-w-xl divide-y divide-gray-200 text-black">
              <Row label="Dec 22, 2026">Registration Opens</Row>
              <Row label="Apr 13, 2027">Registration Closes</Row>
              {/* <Row label="April 26">
                Position papers due via email to committee chairs. See the{" "}
                {FEATURES.SHOW_COMMITTEES ? (
                  <Link className={textLink} href="/committees">
                    committees page
                  </Link>
                ) : (
                  "committees page"
                )}{" "}
                for chair emails and the background.
              </Row> */}
              <Row label={CONFERENCE.shortDate}>Conference Day</Row>
            </dl>
          </AnimateOnScroll>
        </section>

        <section className="border-b border-gray-200 py-16">
          <AnimateOnScroll>
            <SectionHeading>Pricing &amp; Payment</SectionHeading>
            <div className="mx-auto mt-8 max-w-xl space-y-5 leading-relaxed text-black">
              <p>
                The registration fee for NGMUN is $40 per delegate. There is no
                additional delegation or school fee.
              </p>
              <p>
                Please bring your payment with you on the day of the conference.
                Note that we are no longer accepting mailed checks. We
                appreciate your understanding.
              </p>
            </div>
          </AnimateOnScroll>
        </section>

        <div className="py-12 text-center">
          {registrationOpen ? (
            <Link href="/register">
              <Button className="inline-flex items-center gap-2 rounded-full border-2 border-[#4A90E2] bg-white px-4 py-1 text-sm text-[#4A90E2] transition-colors duration-200 hover:bg-[#4A90E2] hover:text-white">
                Register Now
                <ChevronRight className="h-4 w-4" />
              </Button>
            </Link>
          ) : (
            <p className="mx-auto max-w-xl leading-relaxed text-black">
              Information regarding registration, committees, and background
              guides will be released soon! Please email{" "}
              <a href={`mailto:${CONFERENCE.email}`} className={textLink}>
                {CONFERENCE.email}
              </a>{" "}
              with any questions or concerns.
            </p>
          )}
        </div>
      </div>
    </main>
  );
}
