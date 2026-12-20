import Image from "next/image";
import Link from "next/link";
import COMMITTEES, { Chair, Committee } from "@/StaffData/Committees";
import { committees as staffCommittees } from "@/StaffData/Staff";
import { FEATURES } from "@/config/features";
import { BIO_PLACEHOLDER } from "@/lib/placeholders";
import { redirect } from "next/navigation";

const basePath = "/ngmun";

const CHAIR_PROFILES = new Map(
  staffCommittees.flatMap((c) => c.chairs).map((chair) => [chair.name, chair])
);

const TINTS = [
  "#17324D",
  "#12514F",
  "#2A3C63",
  "#1F4E6B",
  "#3E3A66",
  "#4A2F4E"
];

const EMAIL = /([\w.+-]+@[\w-]+(?:\.[\w-]+)+)/;

const outlineLink =
  "inline-block border border-gray-300 px-6 py-3 text-sm text-black transition-colors hover:border-[#4A90E2] hover:text-[#4A90E2]";

function paragraphs(text: string) {
  return text.trim().split(/\n\s*\n/);
}

function withEmailLinks(text: string) {
  return text.split(EMAIL).map((part, i) =>
    i % 2 === 1 ? (
      <a
        key={i}
        href={`mailto:${part}`}
        className="text-[#4A90E2] hover:text-[#357ABD]"
      >
        {part}
      </a>
    ) : (
      part
    )
  );
}

function ChairPhoto({ chair, sizes }: { chair: Chair; sizes: string }) {
  const image = CHAIR_PROFILES.get(chair.name)?.image ?? "";

  return (
    <div className="relative aspect-[4/5] w-full overflow-hidden border border-gray-200 bg-gray-50">
      {image !== "" && (
        <Image
          src={`${basePath}${image}`}
          alt={chair.name}
          fill
          sizes={sizes}
          className="object-cover"
        />
      )}
    </div>
  );
}

function Letter({ committee }: { committee: Committee }) {
  return (
    <section className="grid gap-10 py-16 md:grid-cols-3 md:gap-12">
      <div className="self-start">
        <div className="grid grid-cols-2 gap-4 md:grid-cols-1 md:gap-8">
          {committee.chairs.map((chair) => (
            <figure key={chair.name}>
              <ChairPhoto chair={chair} sizes="(max-width: 768px) 50vw, 280px" />
              <figcaption className="mt-3 text-sm text-black">
                <span className="block font-bold">{chair.name}</span>
                {chair.role}
              </figcaption>
            </figure>
          ))}
        </div>
        <Link href={`/staff#${committee.id}`} className={`mt-8 ${outlineLink}`}>
          Meet the Chairs
        </Link>
      </div>

      <div className="md:col-span-2">
        <h2 className="text-sm font-bold uppercase tracking-[0.2em] text-black">
          Letter from the Chair &amp; Co-Chair
        </h2>
        <div className="mt-6 space-y-5 leading-relaxed text-black">
          {paragraphs(committee.letter).map((paragraph, i) => (
            <p key={i} className="whitespace-pre-line">
              {withEmailLinks(paragraph)}
            </p>
          ))}
        </div>
      </div>
    </section>
  );
}

function ChairBios({ chairs }: { chairs: Chair[] }) {
  return (
    <section className="space-y-10 py-16">
      {chairs.map((chair) => (
        <div key={chair.name} className="flex gap-5">
          <div className="w-24 flex-shrink-0 sm:w-28">
            <ChairPhoto chair={chair} sizes="112px" />
          </div>
          <div className="min-w-0 flex-1 text-sm text-black">
            <p>
              <span className="font-bold">{chair.name}</span>, {chair.role}
            </p>
            {chair.emailConfirmed && (
              <a
                href={`mailto:${chair.email}`}
                className="mt-1 block text-[#4A90E2] hover:text-[#357ABD]"
              >
                {chair.email}
              </a>
            )}
            <p className="mt-2 leading-relaxed">
              {CHAIR_PROFILES.get(chair.name)?.biography?.trim() || BIO_PLACEHOLDER}
            </p>
          </div>
        </div>
      ))}
    </section>
  );
}

type CommitteeDetailParams = {
  id: string;
};

export async function generateStaticParams() {
  const committeeIds = COMMITTEES.map((committee) => committee.id);
  return committeeIds.map((id) => ({ id }));
}

export default function CommitteeDetailPage({
  params,
}: {
  params: CommitteeDetailParams;
}) {
  if (!FEATURES.SHOW_COMMITTEES) {
    redirect("/");
  }

  const index = COMMITTEES.findIndex((c) => c.id === params.id);
  const committee = COMMITTEES[index];

  if (!committee) {
    return <div>Committee not found</div>;
  }

  return (
    <main className="min-h-screen bg-white">
      <div className="relative flex h-[60vh] w-full items-center justify-center overflow-hidden">
        <div className="absolute inset-0">
          <Image
            src={`${basePath}/${committee.image}`}
            alt=""
            fill
            className="object-cover"
            quality={100}
            priority
          />
        </div>
        <div
          className="absolute inset-0 z-10 mix-blend-multiply"
          style={{ backgroundColor: TINTS[index % TINTS.length], opacity: 0.5 }}
        />
        <div className="absolute inset-0 z-20 bg-black/45" />

        <div className="relative z-30 max-w-3xl px-6 text-center">
          <p
            className="animate-fade-in mb-5 text-xs font-semibold uppercase tracking-[0.2em] text-white/75 md:text-sm"
          >
            {committee.committeeName}
          </p>
          <h1
            className="animate-fade-in-down text-3xl font-bold leading-tight tracking-tight text-white md:text-4xl lg:text-5xl"
          >
            {committee.title}
          </h1>
        </div>
      </div>

      <div className="mx-auto max-w-4xl px-6 pt-16">
        <div className="flex justify-center">
          {committee.backgroundGuideUrl ? (
            <a
              href={committee.backgroundGuideUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="border-2 border-black px-10 py-4 text-sm font-semibold uppercase tracking-[0.2em] text-black transition-colors hover:bg-black hover:text-white"
            >
              Background Guide
            </a>
          ) : (
            <span className="border-2 border-gray-300 px-10 py-4 text-sm font-semibold uppercase tracking-[0.2em] text-gray-400">
              Background Guide Coming Soon
            </span>
          )}
        </div>

        <div className="mt-12 space-y-5 text-lg leading-relaxed text-black">
          {paragraphs(committee.description).map((paragraph, i) => (
            <p key={i}>{paragraph}</p>
          ))}
        </div>

        {committee.chairs.length > 0 && (
          <>
            <hr className="mt-16 border-gray-300" />
            {committee.letter ? (
              <Letter committee={committee} />
            ) : (
              <ChairBios chairs={committee.chairs} />
            )}
          </>
        )}

        <hr className="border-gray-300" />

        <div className="py-12 text-center">
          <Link href="/committees" className={outlineLink}>
            All committees
          </Link>
        </div>
      </div>
    </main>
  );
}
