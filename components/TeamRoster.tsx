import Image from "next/image";
import Link from "next/link";
import { Linkedin } from "lucide-react";
import { LoadingImage } from "./LogoLoader";
import type { AcademicYear, Member } from "@/src/data/years";
import { isCurrentYear, membersByGroup } from "@/src/data/years";

function Avatar({ member, size }: { member: Member; size: number }) {
  return (
    <div
      className="flex flex-shrink-0 items-center justify-center overflow-hidden bg-brown-red/70 font-bold text-white"
      style={{ width: size, height: size }}
    >
      {member.image ? (
        <Image src={member.image} alt={member.name} width={size} height={size} className="h-full w-full object-cover" />
      ) : (
        <span aria-hidden="true">
          {member.name
            .split(" ")
            .map((part) => part[0])
            .join("")
            .slice(0, 2)}
        </span>
      )}
    </div>
  );
}

function MemberCard({ member }: { member: Member }) {
  return (
    <div className="flex items-center gap-3 border border-ink/15 bg-card p-3 transition-colors hover:border-brown-red/50">
      <Avatar member={member} size={56} />
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <h3 className="truncate font-sans text-base font-bold text-ink">{member.name}</h3>
          {member.linkedin && (
            <a
              href={member.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              className="text-ink/40 transition-colors hover:text-brown-red"
              aria-label={`${member.name} on linkedin`}
            >
              <Linkedin size={14} />
            </a>
          )}
        </div>
        {member.credentials && <p className="text-sm font-semibold leading-snug text-brown-red">{member.credentials}</p>}
        {member.title && <p className="text-xs text-ink/60">{member.title}</p>}
      </div>
    </div>
  );
}

function Group({ title, members }: { title: string; members: Member[] }) {
  if (members.length === 0) return null;
  return (
    <div className="mb-8">
      <h2 className="mb-3 !font-mono text-xs !font-normal tracking-wide text-brown-red">{title}</h2>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {members.map((m) => (
          <MemberCard key={m.name} member={m} />
        ))}
      </div>
    </div>
  );
}

export default function TeamRoster({ year }: { year: AcademicYear }) {
  const faculty = membersByGroup(year, "faculty");
  const founding = membersByGroup(year, "founding");
  const officers = membersByGroup(year, "officer");
  const archived = !isCurrentYear(year.slug);

  return (
    <div className="min-h-screen pt-16">
      <section className="mx-auto max-w-6xl px-4 pb-4 pt-8 sm:px-6 lg:px-8">
        <h1 className="text-4xl leading-none md:text-5xl">
          meet our <span className="text-brown-red">team</span>
          <span className="ml-3 align-middle font-mono text-sm font-normal text-ink/40">{year.label}</span>
        </h1>
        {archived && (
          <p className="mt-3 text-sm text-ink/50">
            you&apos;re viewing the {year.label} archive ·{" "}
            <Link href="/team" className="text-brown-red hover:underline">
              see the current team →
            </Link>
          </p>
        )}
      </section>

      <section className="mx-auto max-w-6xl px-4 pb-8 pt-4 sm:px-6 lg:px-8">
        {faculty.map((advisor) => (
          <div key={advisor.name} className="mb-8">
            <h2 className="mb-3 !font-mono text-xs !font-normal tracking-wide text-brown-red">faculty advisor</h2>
            <div className="flex items-center gap-4 border border-brown-red bg-card p-3">
              <Avatar member={advisor} size={72} />
              <div className="min-w-0">
                <h3 className="font-sans text-lg font-bold text-ink">{advisor.name}</h3>
                <p className="text-sm font-semibold text-brown-red">
                  {[advisor.title, advisor.credentials].filter(Boolean).join(" · ")}
                </p>
                {advisor.description && <p className="text-sm text-ink/60">{advisor.description}</p>}
              </div>
            </div>
          </div>
        ))}

        <Group title="officers" members={officers} />
        <Group title="founding members" members={founding} />
      </section>

      {!archived && (
        <section className="mx-auto max-w-6xl px-4 pb-12 sm:px-6 lg:px-8">
          <figure className="mx-auto max-w-3xl border border-ink bg-card">
            <LoadingImage
              src="/images/meetings/gbm-nov-8-2026.webp"
              alt="a bos general meeting in erc 125: the pvt sensor team presents its steps while members follow along on laptops"
              width={1200}
              height={672}
              className="h-auto w-full"
            />
            <figcaption className="border-t border-ink px-3 py-2 text-sm text-ink/75">
              <span className="font-mono text-[11px] text-brown-red">general meeting · november 8, 2026</span> the pvt sensor team walks through its plan in erc 125
            </figcaption>
          </figure>
        </section>
      )}
    </div>
  );
}
