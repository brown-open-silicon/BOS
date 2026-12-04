import Link from "next/link";
import { ArrowRight } from "lucide-react";
import NextMeeting from "@/components/NextMeeting";
import LayerExplorer from "@/components/LayerExplorer";
import ScopeTitle from "@/components/ScopeTitle";
import ProjectWafer from "@/components/ProjectWafer";
import { LoadingImage } from "@/components/LogoLoader";
import CourseTree from "@/components/CourseTree";
import Sponsors from "@/components/Sponsors";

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

export default function Home() {
  return (
    <div className="pt-16">
      {/* hero */}
      <section className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-12 px-4 pb-16 pt-12 sm:px-6 lg:grid-cols-[1fr_1.05fr] lg:px-8 lg:pt-20">
        <div>
          <p className="mb-6 font-mono text-xs tracking-wide text-ink/60">brown university · providence, ri</p>
          <ScopeTitle />
          <p className="mb-8 max-w-lg text-xl leading-relaxed text-ink/80">
            brown open silicon (<span className="normal-case">BOS</span>) is a student club that builds chips with free, open-source tools · last summer six of us took an 8-bit sar adc from a blank schematic to an lvs/drc-ready layout for the fab, coming in early 2027
          </p>
          <div className="mb-8 flex flex-wrap gap-3">
            <Link href="#process" className="inline-flex items-center bg-brown-red px-6 py-3.5 font-semibold text-white transition-colors hover:bg-bear">
              see how we build one <ArrowRight className="ml-2" size={18} />
            </Link>
            <Link href="/projects" className="inline-flex items-center border border-ink px-6 py-3.5 font-semibold transition-colors hover:bg-ink hover:text-paper">
              our projects
            </Link>
          </div>
          <NextMeeting />
        </div>

        <LayerExplorer />
      </section>

      <Sponsors />

      {/* numbers */}
      <section className="bg-[#4E3629] text-[#F3EEE6]">
        <dl className="mx-auto grid max-w-6xl grid-cols-3 gap-x-3 px-4 py-2 sm:gap-px sm:px-6 sm:py-0 lg:grid-cols-5 lg:px-8">
          {numbers.map((n) => (
            <div key={n.label} className="py-1.5 sm:py-6 sm:pr-4">
              <dt className="mb-0.5 font-mono text-[10px] leading-tight text-[#F3EEE6]/70 sm:mb-1 sm:text-xs">{n.label}</dt>
              <dd className="font-serif text-xl font-semibold text-gold sm:text-4xl">{n.value}</dd>
            </div>
          ))}
        </dl>
      </section>

      {/* process */}
      <section id="process" className="scroll-mt-16 mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
        <h2 className="mb-4 text-3xl leading-none sm:mb-6 sm:text-5xl">4 steps to make it fab ready</h2>

        <ol className="grid grid-cols-2 border-l border-t border-ink lg:grid-cols-4">
          {steps.map((s) => (
            <li key={s.n} className="flex flex-col border-b border-r border-ink bg-card">
              <div className="flex aspect-[16/10] items-center justify-center overflow-hidden border-b border-ink/15 p-1.5 sm:p-3">
                <LoadingImage src={s.src} alt={s.alt} width={s.w} height={s.h} loaderSize={40} wrapperClassName="flex h-full w-full items-center justify-center" className="max-h-full w-auto object-contain" />
              </div>
              <div className="p-2.5 sm:p-4">
                <div className="mb-1 flex items-baseline justify-between gap-2 font-mono text-[10px] sm:text-[11px]">
                  <span className="text-brown-red">{s.n}</span>
                  <span className="truncate text-ink/60">{s.tool}</span>
                </div>
                <h3 className="font-serif text-base font-semibold leading-tight sm:mb-1 sm:text-xl">{s.title}</h3>
                <p className="hidden text-sm text-ink/75 sm:block">{s.body}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      {/* the wafer: our four project dies */}
      <section className="border-y border-ink bg-card">
        <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
          <h2 className="mb-2 text-4xl leading-none sm:text-5xl">our dies</h2>
          <p className="mb-4 text-lg text-ink/75">four projects on one wafer · pick one to find it, drag to turn it</p>
          <ProjectWafer />
        </div>
      </section>

      {/* curriculum as a tree, physics at the root */}
      <section className="mx-auto max-w-6xl px-4 pb-12 pt-8 sm:px-6 sm:py-16 lg:px-8">
        <div className="mb-5 max-w-2xl sm:mb-8">
          <h2 className="mb-2 text-3xl leading-none sm:mb-3 sm:text-5xl">courses, bottom to top</h2>
          <p className="text-base text-ink/75 sm:text-lg">
            start at the physics, work up to architecture · engn 2912e ends in a real tapeout
          </p>
        </div>
        <CourseTree />
      </section>

    </div>
  );
}
