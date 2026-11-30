import Link from "next/link";
import { ArrowRight } from "lucide-react";
import Image from "next/image";
import NextMeeting from "@/components/NextMeeting";
import Wafer3D from "@/components/Wafer3D";

const curriculum = [
  {
    level: "physical level",
    color: "from-red-600 to-red-400",
    courses: [
      {
        code: "engn 0510",
        name: "electromagnetism",
        description: "foundation in electromagnetic theory"
      }
    ]
  },
  {
    level: "device level",
    color: "from-orange-600 to-orange-400",
    courses: [
      {
        code: "engn 0520",
        name: "circuits & signals",
        description: "basic circuit analysis and signal processing"
      }
    ]
  },
  {
    level: "circuit level",
    color: "from-yellow-600 to-yellow-400",
    courses: [
      {
        code: "engn 1570",
        name: "linear systems",
        description: "linear system analysis and design"
      },
      {
        code: "engn 1620",
        name: "analog electronics",
        description: "analog circuit design fundamentals"
      }
    ]
  },
  {
    level: "logic level",
    color: "from-green-600 to-green-400",
    courses: [
      {
        code: "engn 1630",
        name: "digital electronics",
        description: "digital logic and circuit design"
      }
    ]
  },
  {
    level: "system level",
    color: "from-blue-600 to-blue-400",
    courses: [
      {
        code: "engn 1650",
        name: "embedded systems",
        description: "microcontroller programming and hardware integration"
      },
      {
        code: "engn 2912e",
        name: "low power vlsi",
        description: "includes tapeout project - design to fabrication",
        highlight: true
      },
      {
        code: "engn 2912k",
        name: "mixed-signal",
        description: "analog and digital circuit integration"
      }
    ]
  },
  {
    level: "architecture level",
    color: "from-purple-600 to-purple-400",
    courses: [
      {
        code: "engn 1640",
        name: "computer architecture",
        description: "cpu design and computer organization"
      }
    ]
  }
];

const numbers = [
  { value: "25+", label: "members at meetings" },
  { value: "4", label: "project teams" },
  { value: "96.7%", label: "ternary model accuracy" },
  { value: "1.8 mm", label: "accelerator die, sky130" },
  { value: "862/862", label: "lvs match, sar adc" },
];

const steps = [
  {
    n: "01",
    title: "draw the circuit",
    tool: "xschem",
    body: "every block starts as a schematic, like our strongarm comparator, the part that decides 1 or 0",
    src: "/images/hc/strongarm_schematic.svg",
    alt: "xschem schematic of the strongarm comparator",
    w: 1597,
    h: 805,
  },
  {
    n: "02",
    title: "prove it works",
    tool: "ngspice",
    body: "simulate before you draw: orange is the dac homing in on the input, one bit per clock",
    src: "/images/hc/adc_closed_loop_conversions.png",
    alt: "ngspice simulation of the sar adc converging on five input voltages",
    w: 1600,
    h: 1024,
  },
  {
    n: "03",
    title: "draw the polygons",
    tool: "klayout · magic",
    body: "the schematic becomes geometry: wells, poly and metal, the same layers a fab prints",
    src: "/images/hc/strongarm_layout.png",
    alt: "klayout layout of the strongarm comparator",
    w: 1572,
    h: 957,
  },
  {
    n: "04",
    title: "check it like a fab would",
    tool: "drc · lvs",
    body: "drc catches shapes the fab can't print, lvs proves the layout matches the schematic · ours: 0 drc errors, lvs 862/862",
    src: "/images/hc/sar_logic_layout.png",
    alt: "layout of the sar logic block with 17 flip-flops",
    w: 1573,
    h: 483,
  },
];

const projectDies = [
  { die: "die a · tapeout-ready", title: "8-bit sar adc", detail: "hungry chippos, chipathon 2026" },
  { die: "die b · flagship", title: "ternary ai accelerator", detail: "weights of -1, 0, +1 on sky130 · 3 years" },
  { die: "die c · 1 year", title: "pvt sensor", detail: "ring oscillators and temperature sensing" },
  { die: "die d · 1 year", title: "custom sram", detail: "on-chip memory for the accelerator" },
];

export default function Home() {
  return (
    <div className="pt-16">
      {/* hero */}
      <section className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-12 px-4 pb-16 pt-12 sm:px-6 lg:grid-cols-[1fr_1.05fr] lg:px-8 lg:pt-20">
        <div>
          <p className="mb-6 font-mono text-xs tracking-wide text-ink/60">brown university · providence, ri</p>
          <h1 className="mb-6 text-6xl leading-[0.95] sm:text-7xl">
            we design real chips, <em className="text-brown-red">in the open</em>
          </h1>
          <p className="mb-8 max-w-lg text-xl leading-relaxed text-ink/80">
            a student club building chips with open-source tools · this year: a ternary ai accelerator, on-chip sensors and custom sram
          </p>
          <div className="mb-8 flex flex-wrap gap-3">
            <Link href="/projects#register" className="inline-flex items-center bg-brown-red px-6 py-3.5 font-semibold text-white transition-colors hover:bg-bear">
              join bos <ArrowRight className="ml-2" size={18} />
            </Link>
            <Link href="#process" className="inline-flex items-center border border-ink px-6 py-3.5 font-semibold transition-colors hover:bg-ink hover:text-paper">
              see how we build one
            </Link>
          </div>
          <NextMeeting />
        </div>

        <figure className="border border-ink bg-white">
          <div className="flex items-center justify-between gap-4 border-b border-ink px-3 py-2 font-mono text-[11px] text-ink/70">
            <span>adc_top.gds</span>
            <span className="hidden sm:inline">gf180mcuD · 514.25 × 549.70 µm</span>
          </div>
          <Image
            src="/images/hc/adc_chip_top_layout_annotated.png"
            alt="annotated layout of the hungry chippos 8-bit sar adc: cap-dac, strongarm comparator and sar logic"
            width={1600}
            height={1600}
            priority
            className="h-auto w-full"
          />
          <figcaption className="border-t border-ink px-3 py-2 text-sm text-ink/75">
            <span className="font-mono text-[11px] text-brown-red">fig 1</span> hungry chippos, our 8-bit sar adc for the ieee sscs chipathon · every box is a student-designed block
          </figcaption>
        </figure>
      </section>

      {/* numbers */}
      <section className="bg-bear text-paper">
        <dl className="mx-auto grid max-w-6xl grid-cols-2 gap-px px-4 sm:grid-cols-3 sm:px-6 lg:grid-cols-5 lg:px-8">
          {numbers.map((n) => (
            <div key={n.label} className="py-8 pr-4">
              <dt className="mb-1 font-mono text-xs text-paper/70">{n.label}</dt>
              <dd className="font-serif text-4xl font-semibold text-gold">{n.value}</dd>
            </div>
          ))}
        </dl>
      </section>

      {/* process */}
      <section id="process" className="scroll-mt-16 mx-auto max-w-6xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="mb-12 grid grid-cols-1 gap-6 lg:grid-cols-[1fr_1fr] lg:items-end">
          <h2 className="text-5xl leading-none sm:text-6xl">from a sketch to silicon, in four steps</h2>
          <p className="text-lg text-ink/75">
            no experience needed · real files from our adc, the same steps new members learn on sundays
          </p>
        </div>

        <ol className="grid grid-cols-1 border-l border-t border-ink md:grid-cols-2">
          {steps.map((s) => (
            <li key={s.n} className="flex flex-col border-b border-r border-ink bg-white">
              <div className="flex aspect-[16/10] items-center justify-center overflow-hidden border-b border-ink/15 p-5">
                <Image src={s.src} alt={s.alt} width={s.w} height={s.h} className="max-h-full w-auto object-contain" />
              </div>
              <div className="p-6">
                <div className="mb-2 flex items-baseline justify-between gap-4 font-mono text-xs">
                  <span className="text-brown-red">{s.n}</span>
                  <span className="text-ink/60">{s.tool}</span>
                </div>
                <h3 className="mb-2 font-serif text-2xl font-semibold">{s.title}</h3>
                <p className="text-ink/75">{s.body}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      {/* the wafer */}
      <section className="border-y border-ink bg-white">
        <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-10 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:px-8">
          <div>
            <h2 className="mb-6 text-5xl leading-none sm:text-6xl">
              one wafer, hundreds of dies · <em className="text-brown-red">claim one</em>
            </h2>
            <p className="mb-8 max-w-md text-lg leading-relaxed text-ink/80">
              four dies are ours, the rest are open · bring an idea or join a team
            </p>
            <Link href="/projects#register" className="inline-flex items-center bg-ink px-6 py-3.5 font-semibold text-paper transition-colors hover:bg-brown-red">
              claim a die <ArrowRight className="ml-2" size={18} />
            </Link>
          </div>

          <figure className="flex flex-col items-center gap-4">
            <div className="flex h-[336px] w-full items-center justify-center overflow-x-clip sm:h-[480px]">
              <div className="shrink-0 scale-[0.7] sm:scale-100">
                <Wafer3D />
              </div>
            </div>
            <figcaption className="flex flex-wrap justify-center gap-5 font-mono text-xs">
              <span className="flex items-center gap-2"><span className="h-3 w-3 bg-brown-red" />bos project dies</span>
              <span className="flex items-center gap-2"><span className="h-3 w-3 bg-slate" />open: your idea here</span>
            </figcaption>
          </figure>
        </div>

        <div className="grid grid-cols-1 border-t border-ink sm:grid-cols-2 lg:grid-cols-4">
          {projectDies.map((d, i) => (
            <Link
              key={d.die}
              href="/projects"
              className={`border-ink px-6 py-6 transition-colors hover:bg-paper sm:px-8 ${i < projectDies.length - 1 ? "border-b lg:border-b-0 lg:border-r" : ""} ${i % 2 === 0 ? "sm:border-r" : ""} ${i >= 2 ? "sm:border-b-0" : ""}`}
            >
              <div className="font-mono text-xs text-brown-red">{d.die}</div>
              <div className="mt-1.5 font-serif text-2xl font-semibold">{d.title}</div>
              <div className="mt-1 text-ink/75">{d.detail}</div>
            </Link>
          ))}
        </div>
      </section>

      {/* curriculum as a layer stack */}
      <section className="mx-auto max-w-6xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="mb-10 max-w-2xl">
          <h2 className="mb-4 text-5xl leading-none">courses, bottom to top</h2>
          <p className="text-lg text-ink/75">
            start at the physics, work up to architecture · engn 2912e ends in a real tapeout
          </p>
        </div>

        <ol className="border-t border-ink">
          {curriculum.map((level, i) => (
            <li key={level.level} className="grid grid-cols-1 gap-3 border-b border-ink py-5 md:grid-cols-[220px_1fr]">
              <div className="font-mono text-sm">
                <span className="text-brown-red">L{i + 1}</span> · {level.level}
              </div>
              <div className="grid grid-cols-1 gap-x-8 gap-y-3 sm:grid-cols-2">
                {level.courses.map((course) => (
                  <div key={course.code}>
                    <div className="flex flex-wrap items-baseline gap-2">
                      <span className="font-mono text-xs text-ink/60">{course.code}</span>
                      <span className="font-semibold">{course.name}</span>
                      {course.highlight && (
                        <span className="bg-gold px-1.5 py-0.5 font-mono text-[10px] text-ink">tapeout</span>
                      )}
                    </div>
                    <p className="text-sm text-ink/70">{course.description}</p>
                  </div>
                ))}
              </div>
            </li>
          ))}
        </ol>
      </section>

      {/* support */}
      <section className="border-t border-ink">
        <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-10 sm:px-6 md:flex-row md:items-center md:gap-12 lg:px-8">
          <p className="font-mono text-xs text-ink/60">supported by</p>
          <ul className="flex flex-wrap gap-x-12 gap-y-4 font-serif text-2xl font-semibold">
            <li>
              <a href="https://engineering.brown.edu" className="hover:text-brown-red">brown university school of engineering</a>
            </li>
            <li>
              <a href="https://www.cadence.com" className="hover:text-brown-red">cadence design systems</a>
            </li>
          </ul>
        </div>
      </section>

      {/* cta */}
      <section className="bg-brown-red text-white">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-6 px-4 py-16 sm:px-6 md:flex-row md:items-center lg:px-8">
          <div>
            <h2 className="mb-2 text-4xl sm:text-5xl">no experience required</h2>
            <p className="text-lg text-white/85">come to a general meeting, sundays 4–5pm in erc 125, or sign up and we&apos;ll reach out</p>
          </div>
          <Link href="/projects#register" className="inline-flex items-center bg-white px-7 py-4 font-semibold text-brown-red transition-colors hover:bg-gold hover:text-ink">
            sign up <ArrowRight className="ml-2" size={20} />
          </Link>
        </div>
      </section>
    </div>
  );
}
