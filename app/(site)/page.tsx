import Link from "next/link";
import { ArrowRight } from "lucide-react";
import NextMeeting from "@/components/NextMeeting";
import LayerExplorer from "@/components/LayerExplorer";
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
          <h1 className="mb-6 text-6xl leading-[0.95] sm:text-7xl">
            we design <em className="text-brown-red">open source</em> chips
          </h1>
          <p className="mb-8 max-w-lg text-xl leading-relaxed text-ink/80">
            brown open silicon (bos) is a student club that builds chips with free, open-source tools · last summer six of us took an 8-bit sar adc from a blank schematic to an lvs/drc-ready layout for the fab, coming in early 2027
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
      <section id="process" className="scroll-mt-16 mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
        <h2 className="mb-6 text-4xl leading-none sm:text-5xl">4 steps to make it fab ready</h2>

        <ol className="grid grid-cols-1 border-l border-t border-ink sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((s) => (
            <li key={s.n} className="flex flex-col border-b border-r border-ink bg-white">
              <div className="flex aspect-[16/10] items-center justify-center overflow-hidden border-b border-ink/15 p-3">
                <LoadingImage src={s.src} alt={s.alt} width={s.w} height={s.h} loaderSize={40} wrapperClassName="flex h-full w-full items-center justify-center" className="max-h-full w-auto object-contain" />
              </div>
              <div className="p-4">
                <div className="mb-1 flex items-baseline justify-between gap-4 font-mono text-[11px]">
                  <span className="text-brown-red">{s.n}</span>
                  <span className="text-ink/60">{s.tool}</span>
                </div>
                <h3 className="mb-1 font-serif text-xl font-semibold">{s.title}</h3>
                <p className="text-sm text-ink/75">{s.body}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      {/* the wafer: our four project dies */}
      <section className="border-y border-ink bg-white">
        <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
          <h2 className="mb-2 text-4xl leading-none sm:text-5xl">our dies</h2>
          <p className="mb-4 text-lg text-ink/75">four projects on one wafer · pick one to find it</p>
          <ProjectWafer variant="realistic" />
        </div>
      </section>

      {/* curriculum as a tree, physics at the root */}
      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="mb-8 max-w-2xl">
          <h2 className="mb-3 text-5xl leading-none">courses, bottom to top</h2>
          <p className="text-lg text-ink/75">
            start at the physics, work up to architecture · engn 2912e ends in a real tapeout
          </p>
        </div>
        <CourseTree />
      </section>

    </div>
  );
}
