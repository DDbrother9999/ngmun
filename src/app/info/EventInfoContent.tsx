"use client";

import { Button } from "@/components/ui/button";
import { AnimateOnScroll } from "@/lib/ScrollUtils";
import Link from "next/link";
import { Clock, Mail, MapPin, DollarSign, Calendar } from "lucide-react";
import Image from "next/image";
import { CONFERENCE } from "@/config/features";
import { useRegistrationOpen } from "@/components/RegistrationStatus";
export default function EventInfoContent() {
  const registrationOpen = useRegistrationOpen();
  return (
    <main className="min-h-screen bg-gray-50 flex flex-col items-center justify-center">
      {/* Hero section with parallax */}
      <div className="w-full h-[60vh] relative overflow-hidden flex items-center justify-center">
        <div className="absolute inset-0 bg-blue-800/20 z-10"></div>
        <div className="absolute inset-0 bg-black/20 z-20"></div>

        <div className="absolute inset-0">
          <Image
            src="/infoBg.jpg"
            alt="Registration Background"
            layout="fill"
            objectFit="cover"
            quality={100}
            priority
          />
        </div>

        <div className="relative z-30 text-center px-4">
          <h1 className="text-white font-bold mb-4">
            <span className="block text-3xl md:text-4xl lg:text-5xl mb-2 animate-fade-in-down">
              Event Information
            </span>
          </h1>
          <p className="text-white text-base md:text-lg animate-fade-in">
            Everything you need to know about {CONFERENCE.name}
          </p>
        </div>
      </div>

      <div className="relative z-40 pt-12 pb-8 px-4 md:px-0 max-w-3xl">
        {/* Main content card */}
        <div className="bg-white shadow-lg rounded-3xl p-8 mb-8">
          {/* Key Information Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-12">
            {/* Location Card */}
            <AnimateOnScroll>
              <Link
                href="https://www.google.com/maps/place/Noble+and+Greenough+School/@42.2475,-71.1723,15z"
                target="_blank"
                rel="noopener noreferrer"
                className="block p-6 border rounded-xl transition-all duration-300 hover:shadow-lg hover:border-[#4A90E2]"
              >
                <div className="flex items-center mb-4">
                  <MapPin className="w-6 h-6 text-[#4A90E2] mr-2" />
                  <h3 className="text-xl font-bold text-black">Location</h3>
                </div>
                <p className="text-gray-600">
                  Noble and Greenough School
                  <br />
                  10 Campus Drive
                  <br />
                  Dedham, MA 02026
                </p>
                <p className="text-[#4A90E2] mt-2 text-sm flex items-center">
                  View on Google Maps
                  <svg
                    className="w-4 h-4 ml-1"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"
                    />
                  </svg>
                </p>
              </Link>
            </AnimateOnScroll>

            {/* Contact Card */}
            <AnimateOnScroll>
              <Link
                href="mailto:ngmun@nobles.edu"
                className="block p-6 border rounded-xl transition-all duration-300 hover:shadow-lg hover:border-[#4A90E2]"
              >
                <div className="flex items-center mb-4">
                  <Mail className="w-6 h-6 text-[#4A90E2] mr-2" />
                  <h3 className="text-xl font-bold text-black">Contact</h3>
                </div>
                <p className="text-gray-600">
                  Email: NGMUN@nobles.edu
                  <br />
                  All correspondence should be directed to this address
                </p>
                <p className="text-[#4A90E2] mt-2 text-sm flex items-center">
                  Send us an email
                  <svg
                    className="w-4 h-4 ml-1"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"
                    />
                  </svg>
                </p>
              </Link>
            </AnimateOnScroll>
          </div>

          {/* Schedule Section */}
          <AnimateOnScroll>
            <div className="mb-12">
              <div className="flex items-center mb-4">
                <Clock className="w-6 h-6 text-[#4A90E2] mr-2" />
                <h2 className="text-2xl font-bold text-black">
                  Conference Schedule
                </h2>
              </div>
              <div className="space-y-3 text-gray-600">
                <p>8:30 – 9:00 — Opening Ceremony</p>
                <p>9:00 – 10:30 — First Committee Session</p>
                <p>10:30 – 10:45 — Break</p>
                <p>10:45 – 12:00 — Second Committee Session</p>
                <p>12:00 – 1:00 — Lunch</p>
                <p>1:00 – 3:30 — Third Committee Session</p>
                <p>3:45 – 4:15 — Closing Ceremony</p>
              </div>
            </div>
          </AnimateOnScroll>

          {/* Important Dates */}
          <AnimateOnScroll>
            <div className="mb-12">
              <div className="flex items-center mb-4">
                <Calendar className="w-6 h-6 text-[#4A90E2] mr-2" />
                <h2 className="text-2xl font-bold text-black">Key Dates</h2>
              </div>
              <div className="space-y-3 text-gray-600">
                {/* <p>
                  April 26 — Position papers due via email to committee chairs.
                  See the{" "}
                  {FEATURES.SHOW_COMMITTEES ? (
                    <Link
                      className={"text-[#4A90E2] hover:underline"}
                      href={"/committees"}
                    >
                      committees page
                    </Link>
                  ) : (
                    "committees page"
                  )}{" "}
                  for chair emails and the background.
                </p> */}
                <p>{CONFERENCE.shortDate} — Conference Day</p>
              </div>
            </div>
          </AnimateOnScroll>

          {/* Pricing Information */}
          <AnimateOnScroll>
            <div className="mb-12">
              <div className="flex items-center mb-4">
                <DollarSign className="w-6 h-6 text-[#4A90E2] mr-2" />
                <h2 className="text-2xl font-bold text-black">
                  Pricing & Payment
                </h2>
              </div>
              <div className="space-y-4 text-gray-600">
                <p>
                  The registration fee for NGMUN is $40 per delegate. There is
                  no additional delegation or school fee.
                </p>

                <p>
                  Please bring your payment with you on the day of the
                  conference. Note that we are no longer accepting mailed
                  checks. We appreciate your understanding.
                </p>
              </div>
            </div>
          </AnimateOnScroll>

          {/* Registration Button */}
          <div className="text-center">
            {registrationOpen ? (
              <Link href="/register">
                <Button className="bg-[#4A90E2] hover:bg-[#357ABD] text-white px-8 py-3 rounded-full">
                  Register Now
                </Button>
              </Link>
            ) : (
              <p className="text-gray-600 text-sm md:text-base max-w-xl mx-auto">
                Information regarding registration, committees, and background
                guides will be released soon! Please email{" "}
                <Link
                  href={`mailto:${CONFERENCE.email}`}
                  className="text-[#4A90E2] hover:underline"
                >
                  {CONFERENCE.email}
                </Link>{" "}
                with any questions or concerns.
              </p>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}
