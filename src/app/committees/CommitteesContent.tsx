'use client'

import Image from 'next/image';
import { AnimateOnScroll } from "@/lib/ScrollUtils";
import COMMITTEES, { Committee } from "@/StaffData/Committees";
import { CONFERENCE } from "@/config/features";
import PhotoTile from "@/components/PhotoTile";

const TINTS = [
    '#17324D',
    '#12514F',
    '#2A3C63',
    '#1F4E6B',
    '#3E3A66',
    '#4A2F4E'
];

const SECTIONS: { heading: string; type: Committee['type'] }[] = [
    { heading: "General Assembly", type: "General Assembly" },
    { heading: "Crisis", type: "Crisis" }
];

export default function CommitteesContent() {
    return (
        <main className="min-h-screen bg-white">
            <div className="relative flex h-[60vh] w-full items-center justify-center overflow-hidden">
                <div className="absolute inset-0 z-10 bg-[#17324D]/40"></div>
                <div className="absolute inset-0 z-20 bg-black/30"></div>

                <div className="absolute inset-0">
                    <Image
                        src="/committeesBg.jpg"
                        alt=""
                        fill
                        className="object-cover"
                        quality={100}
                        priority
                    />
                </div>

                <div className="relative z-30 px-4 text-center">
                    <h1
                        className="animate-fade-in-down text-4xl font-bold uppercase tracking-[0.08em] text-white md:text-5xl lg:text-6xl"
                    >
                        Committees
                    </h1>
                    <p
                        className="animate-fade-in mt-4 text-sm font-semibold uppercase tracking-[0.2em] text-white/80 md:text-base"
                    >
                        {CONFERENCE.name}
                    </p>
                </div>
            </div>

            <div className="mx-auto max-w-5xl px-6">
                {SECTIONS.map((section) => {
                    const sectionCommittees = COMMITTEES.filter((c) => c.type === section.type);
                    if (sectionCommittees.length === 0) return null;

                    return (
                        <section key={section.type} className="border-b border-gray-200 py-16 last:border-b-0">
                            <AnimateOnScroll>
                                <h2 className="text-center text-2xl font-bold uppercase tracking-[0.1em] text-black md:text-3xl">
                                    {section.heading}
                                </h2>
                            </AnimateOnScroll>

                            <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                                {sectionCommittees.map((committee) => (
                                    <AnimateOnScroll key={committee.id}>
                                        <PhotoTile
                                            href={`/committees/${committee.id}`}
                                            image={committee.image}
                                            title={committee.committeeName}
                                            subtitle={committee.title}
                                            footer={committee.chairs.map((chair) => chair.name).join(" & ")}
                                            tint={TINTS[COMMITTEES.indexOf(committee) % TINTS.length]}
                                        />
                                    </AnimateOnScroll>
                                ))}
                            </div>
                        </section>
                    );
                })}
            </div>
        </main>
    );
}
