'use client'

import Link from 'next/link';
import Image from 'next/image';
import { AnimateOnScroll } from "@/lib/ScrollUtils";
import COMMITTEES, { Committee } from "@/StaffData/Committees";
import { CONFERENCE } from "@/config/features";

const basePath = process.env.NEXT_PUBLIC_BASE_PATH || "";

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

function CommitteeTile({ committee, index }: { committee: Committee; index: number }) {
    return (
        <AnimateOnScroll>
            <Link
                href={`/committees/${committee.id}`}
                className="group relative block aspect-square overflow-hidden"
            >
                <Image
                    src={`${basePath}/${committee.image}`}
                    alt=""
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div
                    className="absolute inset-0 mix-blend-multiply"
                    style={{ backgroundColor: TINTS[index % TINTS.length], opacity: 0.5 }}
                />
                <div className="absolute inset-0 bg-black/45 transition-colors duration-300 group-hover:bg-black/55" />
                <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-black/60 to-transparent" />

                <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center text-white">
                    <p className="text-2xl font-bold uppercase leading-tight tracking-[0.12em]">
                        {committee.committeeName}
                    </p>
                    <p className="mt-3 text-sm leading-snug text-white/90">
                        {committee.title}
                    </p>
                </div>

                <p className="absolute inset-x-0 bottom-0 p-5 text-center text-xs font-semibold uppercase tracking-[0.15em] text-white/85">
                    {committee.chairs.map((chair) => chair.name).join(" & ")}
                </p>
            </Link>
        </AnimateOnScroll>
    );
}

export default function CommitteesContent() {
    return (
        <main className="min-h-screen bg-white">
            <div className="relative flex h-[60vh] w-full items-center justify-center overflow-hidden">
                <div className="absolute inset-0 z-10 bg-[#17324D]/40"></div>
                <div className="absolute inset-0 z-20 bg-black/30"></div>

                <div className="absolute inset-0">
                    <Image
                        src={`${basePath}/committeesBg.jpg`}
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
                                    <CommitteeTile
                                        key={committee.id}
                                        committee={committee}
                                        index={COMMITTEES.indexOf(committee)}
                                    />
                                ))}
                            </div>
                        </section>
                    );
                })}
            </div>
        </main>
    );
}
