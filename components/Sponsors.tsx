import Image from "next/image";

type Sponsor = {
  name: string;
  href: string;
  /** official logo in /public/images/sponsors; without one the name is set as a wordmark */
  logo?: { src: string; w: number; h: number; className: string };
};

const SPONSORS: Sponsor[] = [
  {
    name: "brown university school of engineering",
    href: "https://engineering.brown.edu",
    // from engineering.brown.edu's own header logo
    logo: { src: "/images/sponsors/brown-engineering.svg", w: 288, h: 123, className: "h-12" },
  },
  {
    name: "cadence design systems",
    href: "https://www.cadence.com",
    // wikimedia commons copy of the cadence wordmark; cadence.com blocks direct downloads
    logo: { src: "/images/sponsors/cadence.svg", w: 400, h: 82, className: "h-7" },
  },
];

/** "sponsored by" strip, placed right under the hero */
export default function Sponsors() {
  return (
    <section className="border-y border-ink bg-card" aria-label="sponsors">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-center gap-3 px-4 py-5 sm:flex-row sm:gap-12 sm:px-6 lg:px-8">
        <p className="shrink-0 font-mono text-xs text-ink/60">sponsored by</p>
        <ul className="flex flex-wrap items-center justify-center gap-x-12 gap-y-3">
          {SPONSORS.map((s) => (
            <li key={s.name}>
              <a href={s.href} target="_blank" rel="noopener noreferrer" className="block opacity-90 transition-opacity hover:opacity-100 dark:rounded-sm dark:bg-[#F3EEE6] dark:px-3 dark:py-1.5" aria-label={s.name}>
                {s.logo ? (
                  <Image src={s.logo.src} alt={s.name} width={s.logo.w} height={s.logo.h} unoptimized className={`${s.logo.className} w-auto`} />
                ) : (
                  <span className="tracking-tight text-xl font-semibold text-ink">{s.name}</span>
                )}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
