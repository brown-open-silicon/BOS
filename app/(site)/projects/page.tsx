import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { academicYears } from "@/src/data/years";
import { LoadingImage } from "@/components/LogoLoader";
import WaferHero from "@/components/WaferHero";

export const metadata: Metadata = {
  title: "projects | brown open silicon",
  description: "the chips brown open silicon is building, what we've finished, and slides from every general meeting",
};

type Project = {
  title: string;
  category: string;
  description: string;
  image?: { src: string; w: number; h: number };
  tech: string[];
  highlights: string[];
  link?: string;
  lead?: string;
};

const ORG = "https://github.com/brown-open-silicon";

// from the nov 8 and nov 14, 2026 general meeting slides and the org repos
const currentProjects: Project[] = [
  {
    title: "ternary ai accelerator",
    category: "flagship",
    description: "a neural-network chip whose weights are only -1, 0 or +1, so it adds instead of multiplying, built to survive radiation bit flips",
    image: { src: "/images/projects/npu_blocks.webp", w: 1400, h: 788 },
    tech: ["systemverilog", "cocotb", "sky130", "librelane", "risc-v"],
    lead: "bruno + sam (integration)",
    highlights: [
      "16×16 array, accumulator and bus: rtl done, all tests pass",
      "96.7% on mnist, rtl matches python bit-for-bit",
      "placed and routed on sky130: 1.79 × 1.81 mm",
    ],
    link: `${ORG}/8-bit-quant`,
  },
  {
    title: "pvt sensor",
    category: "on-chip monitor",
    description: "ring oscillators and a temperature sensor that track process, voltage and temperature so the chip can tune its own power",
    tech: ["analog", "xschem", "ngspice", "sky130"],
    lead: "emily + luc",
    highlights: ["ring oscillator simulated", "frequency vs supply, temperature and corner", "next: ptat temperature sensor"],
    link: `${ORG}/8-bit-quant/tree/main/analog/ring_osc`,
  },
  {
    title: "custom sram",
    category: "memory",
    description: "1 kb of on-chip memory (256 × 32), measured on the monitor chip, then reused inside the accelerator",
    tech: ["6t bitcell", "openram", "cocotb", "sky130"],
    lead: "zeke",
    highlights: ["spec and behavioral model done", "8 cocotb tests passing", "next: sense amp, decoder and a small array"],
    link: `${ORG}/bos-sram-sky130`,
  },
];

const completedProjects: Project[] = [
  {
    title: "hungry chippos: 8-bit sar adc",
    category: "ieee sscs chipathon 2026 · tapeout-ready",
    description: "six of us designed an 8-bit sar adc in gf180mcu, end to end, with open-source tools",
    image: { src: "/images/hungry_chippos_sar_adc.png", w: 1200, h: 800 },
    tech: ["gf180mcu", "xschem", "ngspice", "klayout", "magic"],
    highlights: ["833 ks/s, 7.2 enob (simulated)", "strongarm comparator, 8-bit cap-dac, sar logic", "drc clean, lvs 862/862 netlists match"],
    link: "https://github.com/brubru6707/hungry-chippos-chipathon-2026",
  },
];

// 2025-2026 projects; no public repos found for these yet
const lastYear = [
  { level: "entry", title: "risc-v soc", category: "digital", description: "an ibex demo soc with ram, gpio, uart, spi and a jtag debug module", image: "/images/RISC-V_SoC.png" },
  { level: "entry", title: "systolic array", category: "digital", description: "an edge transformer accelerator, hardware and software designed together", image: "/images/systolic_array.png" },
  { level: "entry", title: "design space exploration", category: "digital", description: "mapping the transformer design space by power, performance and area", image: "/images/design_space_exploration.png" },
  { level: "entry", title: "pll", category: "custom", description: "a phase-locked loop that multiplies 240 mhz up to 2.4 ghz", image: "/images/PLL(Phased-locked_Loop).png" },
  { level: "advanced", title: "5 ghz trx", category: "rf", description: "an rf transceiver with a stacked class-e power amplifier and a dual-issue risc-v core", image: "/images/5GHz_TRX.png" },
];

function ProjectCard({ p }: { p: Project }) {
  return (
    <article className="flex flex-col border border-ink bg-card">
      {p.image && (
        <LoadingImage
          src={p.image.src}
          alt={p.title}
          width={p.image.w}
          height={p.image.h}
          wrapperClassName="aspect-[16/9] overflow-hidden border-b border-ink/15 bg-paper/50 p-2"
          className="h-full w-full object-contain"
        />
      )}
      <div className="flex flex-1 flex-col p-4">
        <p className="mb-1 font-mono text-[11px] text-brown-red">
          {p.category}
          {p.lead && <span className="text-ink/50"> · lead: {p.lead}</span>}
        </p>
        <h3 className="mb-1 tracking-tight text-2xl font-semibold leading-tight">{p.title}</h3>
        <p className="mb-3 text-sm text-ink/75">{p.description}</p>
        <ul className="mb-3 space-y-1 text-sm">
          {p.highlights.map((h) => (
            <li key={h} className="flex gap-2">
              <span className="mt-2 h-1.5 w-1.5 shrink-0 bg-brown-red" />
              {h}
            </li>
          ))}
        </ul>
        <div className="mt-auto flex flex-wrap items-center gap-1.5 border-t border-ink/15 pt-3">
          {p.tech.map((t) => (
            <span key={t} className="border border-ink/15 px-1.5 py-0.5 font-mono text-[10px] text-ink/60">
              {t}
            </span>
          ))}
          {p.link && (
            <a href={p.link} target="_blank" rel="noopener noreferrer" className="ml-auto inline-flex items-center text-sm font-semibold text-brown-red hover:underline">
              github <ArrowUpRight size={14} className="ml-0.5" />
            </a>
          )}
        </div>
      </div>
    </article>
  );
}

function Heading({ children, note }: { children: React.ReactNode; note?: string }) {
  return (
    <div className="mb-4 flex items-baseline gap-3">
      <h2 className="text-3xl leading-none">{children}</h2>
      {note && <span className="font-mono text-xs text-ink/50">{note}</span>}
    </div>
  );
}

export default function ProjectsPage() {
  return (
    <div className="pt-16">
      <WaferHero>
        <h1 className="text-5xl leading-none md:text-6xl" style={{ textShadow: "0 0 6px rgb(var(--c-paper)), 0 0 18px rgb(var(--c-paper)), 0 0 36px rgb(var(--c-paper))" }}>
          projects
        </h1>
      </WaferHero>

      <div className="mx-auto max-w-6xl space-y-12 px-4 py-10 sm:px-6 lg:px-8">
        <section>
          <Heading note="2026-2027">building now</Heading>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            {currentProjects.map((p) => (
              <ProjectCard key={p.title} p={p} />
            ))}
          </div>
        </section>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
          <section>
            <Heading>finished</Heading>
            {completedProjects.map((p) => (
              <ProjectCard key={p.title} p={p} />
            ))}
          </section>

          <section className="lg:col-span-2">
            <Heading note="2025-2026">last year</Heading>
            <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {lastYear.map((p) => (
                <li key={p.title} className="border border-ink/20 bg-card">
                  <LoadingImage
                    src={p.image}
                    alt={p.title}
                    width={800}
                    height={600}
                    loaderSize={32}
                    wrapperClassName="aspect-[4/3] overflow-hidden border-b border-ink/10 p-2"
                    className="h-full w-full object-contain"
                  />
                  <div className="p-3">
                    <p className="font-mono text-[10px] text-brown-red">
                      {p.level} · {p.category}
                    </p>
                    <h3 className="font-sans text-base font-bold leading-tight">{p.title}</h3>
                    <p className="text-xs text-ink/65">{p.description}</p>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        </div>

        <section id="meetings" className="scroll-mt-20">
          <Heading>meetings</Heading>
          <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
            {academicYears
              .filter((y) => y.meetings.length > 0)
              .map((y) => (
                <div key={y.slug}>
                  <h3 className="mb-2 !font-mono text-xs !font-normal text-brown-red">{y.label}</h3>
                  <ol className="border-t border-ink">
                    {y.meetings.map((m) => {
                      const row = (
                        <>
                          <span className="w-24 shrink-0 font-mono text-[11px] text-ink/50">{m.date.replace(/, \d{4}$/, "")}</span>
                          <span className="flex-1">{m.title}</span>
                          <span className="shrink-0 font-mono text-[11px] text-brown-red">{m.pdf ? "slides →" : "slides soon"}</span>
                        </>
                      );
                      return (
                        <li key={m.slug} className="border-b border-ink/15">
                          {m.pdf ? (
                            <Link href={`/meetings/${m.slug}`} className="flex items-baseline gap-3 py-2 text-sm transition-colors hover:bg-card hover:text-brown-red">
                              {row}
                            </Link>
                          ) : (
                            <div className="flex items-baseline gap-3 py-2 text-sm text-ink/60">{row}</div>
                          )}
                        </li>
                      );
                    })}
                  </ol>
                </div>
              ))}
          </div>
        </section>
      </div>
    </div>
  );
}
