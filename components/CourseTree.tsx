"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import Popup from "./Popup";

type Course = {
  code: string;
  name: string;
  /** full catalog title */
  title: string;
  /** what the course covers, summarized from the brown bulletin */
  about: string;
  offered?: string;
  tapeout?: boolean;
  /** row: 1 = physical (bottom) … 6 = architecture (top) */
  level: number;
  /** horizontal position, % of the tree's width */
  x: number;
};

const LEVELS = ["physical", "device", "circuit", "logic", "system", "architecture"];

const COURSES: Course[] = [
  {
    code: "engn 0510",
    name: "electromagnetism",
    title: "electricity and magnetism",
    about: "charge, current, fields and potential; resistors, capacitors and inductors; how materials behave electrically and magnetically; electromagnetic waves. lectures, recitation and lab",
    offered: "fall",
    level: 1,
    x: 30,
  },
  {
    code: "engn 0520",
    name: "circuits & signals",
    title: "electrical circuits and signals",
    about: "analyzing and designing circuits described by linear differential equations, with the frequency domain from the start: circuit theorems, transients, fourier series, laplace, a first look at diodes and transistors, and labs in audio and controls",
    offered: "spring",
    level: 2,
    x: 30,
  },
  {
    code: "engn 1570",
    name: "linear systems",
    title: "linear system analysis",
    about: "discrete and continuous signals in time and frequency: modulation, sampling, spectra, analog and digital filters, fourier, laplace and z-transforms, state space and stability",
    offered: "fall",
    level: 3,
    x: 10,
  },
  {
    code: "engn 1620",
    name: "analog electronics",
    title: "analysis and design of electronic circuits",
    about: "transistor-level analog ic design with diodes and mosfets, applied to sensing and interfacing in biology, wireless and computing, including noise and the limits of sensing. text: razavi, fundamentals of microelectronics",
    offered: "spring",
    level: 3,
    x: 38,
  },
  {
    code: "engn 1630",
    name: "digital electronics",
    title: "digital electronics systems design",
    about: "boolean algebra, gates, flip-flops, state machines, memory and timing, then binary arithmetic, cpu organization, fpgas and verilog, with a heavy lab component",
    offered: "fall",
    level: 4,
    x: 72,
  },
  {
    code: "engn 2912k",
    name: "mixed-signal",
    title: "mixed-signal electronic design",
    about: "adcs, dacs, switched-capacitor circuits, noise and distortion, with simulation and system design projects drawn from biological sensing and instrumentation. capped at 20 students",
    level: 5,
    x: 38,
  },
  {
    code: "engn 2912e",
    name: "low power vlsi",
    title: "low power vlsi system design",
    about: "the hard parts of modern chips (power, timing, interconnect, noise) and the tricks that fix them, through labs and a team project across the full digital flow, verilog to layout and verification. there's an option to tape out in gf 180nm",
    offered: "fall",
    tapeout: true,
    level: 5,
    x: 62,
  },
  {
    code: "engn 1650",
    name: "embedded systems",
    title: "embedded microprocessor design",
    about: "small teams design a working product around a microprocessor: spec, circuits, firmware, pcb layout, build, packaging and cost. mostly for senior concentrators; c helps but isn't required",
    offered: "fall",
    level: 5,
    x: 86,
  },
  {
    code: "engn 1640",
    name: "computer architecture",
    title: "design of computing systems",
    about: "assembly, instruction sets, pipelining, superscalar and vliw processors, memory systems and i/o. in lab you build a bootable pipelined mips processor and tune it for speed and area",
    offered: "spring",
    level: 6,
    x: 72,
  },
];

/** [from, to, solid = listed prerequisite | dashed = builds on] */
const EDGES: [string, string, "pre" | "builds"][] = [
  ["engn 0510", "engn 0520", "builds"],
  ["engn 0520", "engn 1570", "pre"],
  ["engn 0520", "engn 1620", "pre"],
  ["engn 0520", "engn 1630", "builds"],
  ["engn 1620", "engn 2912k", "pre"],
  ["engn 1630", "engn 2912k", "pre"],
  ["engn 1630", "engn 2912e", "builds"],
  ["engn 1630", "engn 1650", "pre"],
  ["engn 1630", "engn 1640", "pre"],
];

const ROW = 10; // svg units per level
const byCode = Object.fromEntries(COURSES.map((c) => [c.code, c]));
const yOf = (level: number) => (6 - level) * ROW + ROW / 2;
const cabUrl = (code: string) =>
  `https://cab.brown.edu/?keyword=${encodeURIComponent(code.toUpperCase())}&srcdb=999999`;

function prereqsOf(code: string) {
  return EDGES.filter(([, to, kind]) => to === code && kind === "pre").map(([from]) => from);
}

export default function CourseTree() {
  const [open, setOpen] = useState<Course | null>(null);
  const [hover, setHover] = useState<string | null>(null);
  const focus = open?.code ?? hover;

  return (
    <div className="grid grid-cols-[52px_1fr] md:grid-cols-[150px_1fr]">
      {/* level labels, top = architecture */}
      <ol className="flex flex-col" aria-hidden="true">
        {[...LEVELS].reverse().map((name, i) => (
          <li key={name} className="flex h-16 items-center border-b border-ink/10 font-mono text-[11px] md:h-[84px] md:text-xs">
            <span className="normal-case text-brown-red">L{6 - i}</span>
            <span className="ml-1.5 hidden text-ink/60 md:inline">· {name}</span>
          </li>
        ))}
      </ol>

      <div className="relative">
        <svg
          className="absolute inset-0 h-full w-full"
          viewBox={`0 0 100 ${ROW * 6}`}
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          {EDGES.map(([from, to, kind]) => {
            const a = byCode[from];
            const b = byCode[to];
            const y1 = yOf(a.level);
            const y2 = yOf(b.level);
            const mid = (y1 + y2) / 2;
            const lit = focus === from || focus === to;
            return (
              <path
                key={from + to}
                d={`M ${a.x} ${y1} C ${a.x} ${mid}, ${b.x} ${mid}, ${b.x} ${y2}`}
                fill="none"
                vectorEffect="non-scaling-stroke"
                stroke={lit ? "#C00404" : "rgb(var(--c-ink) / 0.45)"}
                strokeWidth={lit ? 2.5 : 1.25}
                strokeDasharray={kind === "builds" ? "5 5" : undefined}
                style={{ transition: "stroke 200ms, stroke-width 200ms" }}
              />
            );
          })}
        </svg>

        {COURSES.map((c) => (
          <div
            key={c.code}
            className="absolute -translate-x-1/2 -translate-y-1/2"
            style={{ left: `${c.x}%`, top: `${(yOf(c.level) / (ROW * 6)) * 100}%` }}
          >
            <motion.button
              type="button"
              onClick={() => setOpen(c)}
              onMouseEnter={() => setHover(c.code)}
              onMouseLeave={() => setHover(null)}
              onFocus={() => setHover(c.code)}
              onBlur={() => setHover(null)}
              whileHover={{ y: -3 }}
              whileTap={{ scale: 0.9 }}
              className={`block border bg-card px-2 py-1.5 text-left transition-colors md:px-3 md:py-2 ${
                focus === c.code ? "border-brown-red shadow-[3px_3px_0_0_#C00404]" : "border-ink hover:border-brown-red"
              } ${c.tapeout ? "border-b-4 border-b-gold md:border-b" : ""}`}
              aria-label={`${c.code} ${c.name}: more about this course`}
            >
              <span className="block whitespace-nowrap font-mono text-[10px] text-ink/60 md:text-[11px]">
                {c.code.replace("engn ", "")}
                {c.tapeout && <span className="ml-1 hidden bg-gold px-1 text-ink md:inline">tapeout</span>}
              </span>
              <span className="hidden whitespace-nowrap text-sm font-semibold md:block">{c.name}</span>
            </motion.button>
          </div>
        ))}

        {/* keeps the tree's height in step with the label rows */}
        <div className="h-[384px] md:h-[504px]" />
      </div>

      <p className="col-span-2 mt-3 flex flex-wrap gap-x-5 gap-y-1 font-mono text-[11px] text-ink/60">
        <span className="flex items-center gap-2"><span className="w-6 border-t border-ink/60" />prerequisite</span>
        <span className="flex items-center gap-2"><span className="w-6 border-t border-dashed border-ink/60" />builds on</span>
        <span>tap a course for what it covers</span>
      </p>

      <Popup open={!!open} onClose={() => setOpen(null)} kicker={open ? `${open.code} · level ${open.level}, ${LEVELS[open.level - 1]}` : undefined} title={open?.title ?? ""}>
        {open && (
          <>
            <p className="mb-4 leading-relaxed text-ink/80">{open.about}</p>
            <dl className="mb-5 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 font-mono text-xs">
              {open.offered && (
                <>
                  <dt className="text-ink/50">offered</dt>
                  <dd>{open.offered}</dd>
                </>
              )}
              <dt className="text-ink/50">needs</dt>
              <dd>{prereqsOf(open.code).join(" + ") || "no engn prerequisite on this map"}</dd>
            </dl>
            <a
              href={cabUrl(open.code)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center bg-brown-red px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-bear"
            >
              see it on cab <ArrowUpRight className="ml-1.5" size={16} />
            </a>
          </>
        )}
      </Popup>
    </div>
  );
}
