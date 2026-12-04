"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import Link from "next/link";
import { LogoLoader } from "./LogoLoader";

export type WaferVariant = "realistic" | "abstract" | "blocky" | "pixelated";

type Project = {
  key: string;
  name: string;
  tag: string;
  color: string;
  /** layout render shown inside the die; dies without one get an x: no layout yet */
  img?: string;
  r: number;
  c: number;
  span: number;
};

export const WAFER_PROJECTS: Project[] = [
  { key: "adc", name: "8-bit sar adc", tag: "tapeout-ready · gf180", color: "#C00404", img: "/images/dies/adc.webp", r: 3, c: 1, span: 2 },
  { key: "npu", name: "ternary ai accelerator", tag: "flagship · sky130", color: "#E0A100", img: "/images/dies/npu.webp", r: 2, c: 5, span: 2 },
  { key: "pvt", name: "pvt sensor", tag: "in design · no layout yet", color: "#2766EB", r: 6, c: 3, span: 1 },
  // the stock sky130 1 kb macro stands in until the team's own sram has a layout
  { key: "sram", name: "sky130 sram", tag: "stock 1 kb macro · ours replaces it", color: "#F07C1A", img: "/images/dies/sram.webp", r: 6, c: 6, span: 1 },
];

const N = 10; // dies across
const EDGE = 0.47; // usable radius, wafer radius is 0.5

type Cell = { r: number; c: number; full: boolean };
const covered = new Set<string>();
for (const p of WAFER_PROJECTS) for (let i = 0; i < p.span; i++) for (let j = 0; j < p.span; j++) covered.add(`${p.r + i},${p.c + j}`);

const CELLS: Cell[] = [];
for (let r = 0; r < N; r++)
  for (let c = 0; c < N; c++) {
    if (covered.has(`${r},${c}`)) continue;
    const corners = [[c, r], [c + 1, r], [c, r + 1], [c + 1, r + 1]].map(([x, y]) => Math.hypot(x / N - 0.5, y / N - 0.5));
    const full = corners.every((d) => d <= EDGE);
    const any = corners.some((d) => d < 0.5);
    if (any) CELLS.push({ r, c, full });
  }

const box = (r: number, c: number, span = 1, pad = 0.12) => ({
  left: `${((c + pad / 2) / N) * 100}%`,
  top: `${((r + pad / 2) / N) * 100}%`,
  width: `${((span - pad) / N) * 100}%`,
  height: `${((span - pad) / N) * 100}%`,
});

type DieProps = {
  selected: string | null;
  /** spin and tilt from dragging, in degrees */
  rot: number;
  tilt: number;
  setHover: (k: string | null) => void;
  setPinned: (k: string) => void;
  refs: React.MutableRefObject<Record<string, HTMLElement | null>>;
};

function XMark({ color, stroke = 10 }: { color: string; stroke?: number }) {
  return (
    <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full" preserveAspectRatio="none" aria-hidden="true">
      <path d="M18 18 L82 82 M82 18 L18 82" stroke={color} strokeWidth={stroke} strokeLinecap="square" />
    </svg>
  );
}

/** the selection ring, drawn on the die itself */
function SelectRing({ on, color }: { on: boolean; color: string }) {
  if (!on) return null;
  return (
    <>
      <span className="pointer-events-none absolute -inset-[3px]" style={{ boxShadow: `0 0 0 3px ${color}` }} />
      <span className="bos-ping pointer-events-none absolute -inset-[3px]" style={{ boxShadow: `0 0 0 3px ${color}` }} />
    </>
  );
}

/** a project die's face: its layout, or an x */
function ProjectFace({ p, dim }: { p: Project; dim: boolean }) {
  return (
    <span className="absolute inset-0 overflow-hidden transition-opacity" style={{ opacity: dim ? 0.45 : 1, background: p.img ? "#0e1014" : `${p.color}33`, outline: `2px solid ${p.color}`, outlineOffset: -1 }}>
      {p.img ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={p.img} alt="" className="h-full w-full object-cover" draggable={false} />
      ) : (
        <XMark color={p.color} />
      )}
    </span>
  );
}

function projectHandlers(p: Project, { setHover, setPinned, refs }: DieProps) {
  return {
    ref: (el: HTMLElement | null) => {
      refs.current[p.key] = el;
    },
    onMouseEnter: () => setHover(p.key),
    onMouseLeave: () => setHover(null),
    onClick: () => setPinned(p.key),
    "aria-label": p.name,
  };
}

/* ---------- 1. realistic: polished silicon, tilted ---------- */
function Realistic(props: DieProps) {
  const { selected, rot, tilt } = props;
  return (
    <div className="absolute inset-0" style={{ perspective: 1600 }}>
      <div className="absolute inset-[4%]" style={{ transformStyle: "preserve-3d", transform: `rotateX(${tilt}deg) rotateZ(${rot}deg)` }}>
        <div className="absolute inset-[6%] rounded-full bg-black/30 blur-2xl" style={{ transform: "translateZ(-40px)" }} />
        {[0, 1, 2, 3, 4, 5, 6].map((z) => (
          <div key={z} className="absolute inset-0 rounded-full bg-[#7f868f]" style={{ transform: `translateZ(${z}px)` }} />
        ))}
        <div
          className="absolute inset-0 overflow-hidden rounded-full"
          style={{ transform: "translateZ(7px)", background: "radial-gradient(circle at 35% 30%, #e6e9ee 0%, #b8bec7 45%, #8e959f 100%)" }}
        >
          {CELLS.map((d) => (
            <span
              key={`${d.r},${d.c}`}
              className="absolute"
              style={{
                ...box(d.r, d.c, 1, 0.08),
                background: "linear-gradient(135deg, #9aa1ac, #c5cad2 55%, #a3aab4)",
                backgroundImage:
                  "repeating-linear-gradient(0deg, rgba(60,70,90,0.18) 0 1px, transparent 1px 5px), repeating-linear-gradient(90deg, rgba(60,70,90,0.12) 0 1px, transparent 1px 7px), linear-gradient(135deg, #9aa1ac, #c5cad2 55%, #a3aab4)",
                opacity: d.full ? (selected ? 0.55 : 0.95) : 0.45,
              }}
            />
          ))}
          {WAFER_PROJECTS.map((p) => (
            <button key={p.key} type="button" className="absolute" style={box(p.r, p.c, p.span, 0.08)} {...projectHandlers(p, props)}>
              <ProjectFace p={p} dim={!!selected && selected !== p.key} />
              <SelectRing on={selected === p.key} color={p.color} />
            </button>
          ))}
          {/* thin-film shimmer */}
          <div
            className="pointer-events-none absolute inset-0 rounded-full mix-blend-screen"
            style={{ background: "conic-gradient(from 20deg, rgba(255,120,200,0.20), rgba(120,200,255,0.22), rgba(140,255,170,0.16), rgba(255,220,120,0.20), rgba(255,120,200,0.20))" }}
          />
          <span className="absolute -bottom-[2px] left-1/2 -ml-5 h-2 w-10 bg-paper" />
        </div>
      </div>
    </div>
  );
}

/* ---------- 2. abstract: dots, rings, flat ---------- */
function Abstract(props: DieProps) {
  const { selected, rot } = props;
  return (
    <div className="absolute inset-[4%]" style={{ transform: `rotate(${rot}deg)` }}>
      <div className="absolute inset-0 rounded-full border border-ink/30" />
      <div className="bos-spin absolute inset-[3%] animate-[spin_60s_linear_infinite] rounded-full border border-dashed border-ink/20" />
      <div className="absolute inset-[18%] rounded-full border border-ink/10" />
      {CELLS.map((d) => (
        <span key={`${d.r},${d.c}`} className="absolute flex items-center justify-center" style={box(d.r, d.c)}>
          <span className="block rounded-full bg-ink transition-opacity" style={{ width: "22%", height: "22%", opacity: d.full ? (selected ? 0.12 : 0.28) : 0.1 }} />
        </span>
      ))}
      {WAFER_PROJECTS.map((p) => (
        <button key={p.key} type="button" className="absolute rounded-[18%] p-[3px] transition-transform hover:scale-105" style={{ ...box(p.r, p.c, p.span, 0.18), background: p.color }} {...projectHandlers(p, props)}>
          <span className="relative block h-full w-full overflow-hidden rounded-[14%] bg-paper">
            {p.img ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={p.img} alt="" className="h-full w-full object-cover" style={{ opacity: selected && selected !== p.key ? 0.4 : 1 }} draggable={false} />
            ) : (
              <XMark color={p.color} stroke={8} />
            )}
          </span>
          <SelectRing on={selected === p.key} color={p.color} />
        </button>
      ))}
    </div>
  );
}

/* ---------- 3. blocky: isometric die blocks ---------- */
function Block({ r, c, span = 1, h, top, side, children }: { r: number; c: number; span?: number; h: number; top: string; side: string; children?: React.ReactNode }) {
  const b = box(r, c, span, 0.14);
  return (
    <div className="absolute" style={{ ...b, transformStyle: "preserve-3d" }}>
      {/* south and east walls */}
      <span className="absolute left-0 top-full w-full" style={{ height: h, background: side, filter: "brightness(0.8)", transformOrigin: "top", transform: "rotateX(90deg)" }} />
      <span className="absolute left-full top-0 h-full" style={{ width: h, background: side, filter: "brightness(0.65)", transformOrigin: "left", transform: "rotateY(-90deg)" }} />
      <span className="absolute left-0 top-0 h-full" style={{ width: h, background: side, filter: "brightness(0.65)", transformOrigin: "left", transform: "rotateY(-90deg)" }} />
      <span className="absolute left-0 top-0 w-full" style={{ height: h, background: side, filter: "brightness(0.8)", transformOrigin: "top", transform: "rotateX(90deg)" }} />
      <div className="absolute inset-0 overflow-hidden" style={{ transform: `translateZ(${h}px)`, background: top, transition: "transform 300ms" }}>
        {children}
      </div>
    </div>
  );
}

function Blocky(props: DieProps) {
  const { selected, rot, tilt } = props;
  return (
    <div className="absolute inset-0" style={{ perspective: 2200 }}>
      <div className="absolute inset-[5%]" style={{ transformStyle: "preserve-3d", transform: `rotateX(${tilt + 28}deg) rotateZ(${rot - 38}deg)` }}>
        {[0, 2, 4, 6, 8].map((z) => (
          <div key={z} className="absolute inset-0 rounded-full bg-[#4E3629]" style={{ transform: `translateZ(${z - 10}px)` }} />
        ))}
        <div className="absolute inset-0 rounded-full bg-[#e9e2d6]" style={{ transform: "translateZ(0px)" }} />
        {CELLS.filter((d) => d.full).map((d) => (
          <Block key={`${d.r},${d.c}`} r={d.r} c={d.c} h={6} top={selected ? "#cfd4db" : "#b9c0c8"} side="#98A4AE" />
        ))}
        {WAFER_PROJECTS.map((p) => {
          const lift = selected === p.key ? 34 : 16;
          return (
            <div key={p.key} className="absolute" style={{ ...box(p.r, p.c, p.span, 0), transformStyle: "preserve-3d" }}>
              <Block r={0} c={0} span={N} h={lift} top={p.img ? "#0e1014" : `${p.color}55`} side={p.color}>
                <button type="button" className="absolute inset-0" {...projectHandlers(p, props)}>
                  {p.img ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={p.img} alt="" className="h-full w-full object-cover" draggable={false} />
                  ) : (
                    <XMark color={p.color} />
                  )}
                </button>
              </Block>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* ---------- 4. pixelated: a 64 px wafer, scaled up ---------- */
function Pixelated(props: DieProps) {
  const { selected, rot } = props;
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [imgs, setImgs] = useState<Record<string, HTMLImageElement>>({});
  const [blink, setBlink] = useState(false);

  useEffect(() => {
    for (const p of WAFER_PROJECTS) {
      if (!p.img) continue;
      const im = new Image();
      im.src = p.img;
      im.onload = () => setImgs((s) => ({ ...s, [p.key]: im }));
    }
    const t = setInterval(() => setBlink((b) => !b), 450);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    const cv = canvasRef.current;
    const ctx = cv?.getContext("2d");
    if (!cv || !ctx) return;
    const S = 64;
    const cell = S / N;
    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++)
      for (let x = 0; x < S; x++) {
        const d = Math.hypot((x + 0.5) / S - 0.5, (y + 0.5) / S - 0.5);
        if (d > 0.5) continue;
        const shade = d > 0.48 ? "#6d747d" : (x + y) % 7 === 0 ? "#c3c9d1" : "#adb4bd";
        ctx.fillStyle = shade;
        ctx.fillRect(x, y, 1, 1);
      }
    ctx.fillStyle = "#8a919a";
    for (let i = 1; i < N; i++) {
      const p = Math.round(i * cell);
      for (let k = 0; k < S; k++) {
        if (Math.hypot((p + 0.5) / S - 0.5, (k + 0.5) / S - 0.5) < 0.48) ctx.fillRect(p, k, 1, 1);
        if (Math.hypot((k + 0.5) / S - 0.5, (p + 0.5) / S - 0.5) < 0.48) ctx.fillRect(k, p, 1, 1);
      }
    }
    for (const pr of WAFER_PROJECTS) {
      const x = Math.round(pr.c * cell) + 1;
      const y = Math.round(pr.r * cell) + 1;
      const w = Math.round(pr.span * cell) - 1;
      const on = selected === pr.key && blink;
      ctx.fillStyle = on ? "#ffffff" : pr.color;
      ctx.fillRect(x - 1, y - 1, w + 1, w + 1);
      const im = imgs[pr.key];
      if (im) ctx.drawImage(im, x, y, w - 1, w - 1);
      else {
        ctx.fillStyle = "#e4e7ec";
        ctx.fillRect(x, y, w - 1, w - 1);
        ctx.fillStyle = `${pr.color}40`;
        ctx.fillRect(x, y, w - 1, w - 1);
        ctx.fillStyle = on ? "#ffffff" : pr.color;
        for (let i = 0; i < w - 1; i++) {
          ctx.fillRect(x + i, y + i, 1, 1);
          ctx.fillRect(x + w - 2 - i, y + i, 1, 1);
        }
      }
    }
    ctx.fillStyle = "#F3EEE6";
    ctx.fillRect(29, 62, 6, 2);
  }, [imgs, selected, blink]);

  return (
    <div className="absolute inset-[4%]" style={{ transform: `rotate(${rot}deg)` }}>
      <canvas ref={canvasRef} width={64} height={64} className="h-full w-full" style={{ imageRendering: "pixelated" }} />
      {WAFER_PROJECTS.map((p) => (
        <button key={p.key} type="button" className="absolute" style={box(p.r, p.c, p.span, 0)} {...projectHandlers(p, props)}>
          <SelectRing on={selected === p.key} color={p.color} />
        </button>
      ))}
    </div>
  );
}

const VARIANTS = { realistic: Realistic, abstract: Abstract, blocky: Blocky, pixelated: Pixelated };

/** the four project dies on one wafer; pick a project below and the wafer points at it */
export default function ProjectWafer({ variant = "realistic", compact = false }: { variant?: WaferVariant; compact?: boolean }) {
  const [hover, setHover] = useState<string | null>(null);
  const [pinned, setPinned] = useState<string | null>(null);
  const [ready, setReady] = useState(false);
  const [mark, setMark] = useState<{ x: number; y: number; w: number; h: number } | null>(null);
  const [rot, setRot] = useState(-8);
  const tilt = 30;
  const [dragging, setDragging] = useState(false);
  const drag = useRef<{ x: number; y: number; a: number; moved: boolean } | null>(null);
  const refs = useRef<Record<string, HTMLElement | null>>({});
  const stageRef = useRef<HTMLDivElement>(null);
  const selected = hover ?? pinned;

  // grab and turn: the wafer follows the pointer's angle around its center, like spinning a record.
  // on a tilted wafer, screen y is squashed by cos(tilt), so it is stretched back before taking the angle.
  const squash = Math.cos(((variant === "blocky" ? tilt + 28 : variant === "realistic" ? tilt : 0) * Math.PI) / 180);
  const angleAt = (x: number, y: number) => {
    const b = stageRef.current!.getBoundingClientRect();
    return (Math.atan2((y - (b.top + b.height / 2)) / squash, x - (b.left + b.width / 2)) * 180) / Math.PI;
  };
  const onDown = (e: React.PointerEvent) => {
    drag.current = { x: e.clientX, y: e.clientY, a: angleAt(e.clientX, e.clientY), moved: false };
  };
  const onMove = (e: React.PointerEvent) => {
    const d = drag.current;
    if (!d) return;
    if (!d.moved && Math.hypot(e.clientX - d.x, e.clientY - d.y) < 5) return;
    if (!d.moved) {
      d.moved = true;
      setDragging(true);
      (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    }
    const a = angleAt(e.clientX, e.clientY);
    let delta = a - d.a;
    if (delta > 180) delta -= 360;
    if (delta < -180) delta += 360;
    d.a = a;
    setRot((r) => r + delta);
  };
  const onUp = () => {
    // a drag that ends on a die shouldn't also select it
    if (drag.current?.moved) setTimeout(() => (drag.current = null), 0);
    else drag.current = null;
    setDragging(false);
  };
  const pin = (k: string) => {
    if (drag.current?.moved) return;
    setPinned((p) => (p === k ? null : k));
  };
  const Variant = VARIANTS[variant];

  useEffect(() => {
    // wait for the die renders before showing the wafer
    let left = WAFER_PROJECTS.filter((p) => p.img).length;
    for (const p of WAFER_PROJECTS) {
      if (!p.img) continue;
      const im = new Image();
      im.onload = im.onerror = () => --left <= 0 && setReady(true);
      im.src = p.img;
    }
  }, []);

  // keep the label over the selected die while the wafer turns
  useLayoutEffect(() => {
    if (!selected) {
      setMark(null);
      return;
    }
    let raf = 0;
    const tick = () => {
      const el = refs.current[selected];
      const stage = stageRef.current;
      if (el && stage) {
        const a = el.getBoundingClientRect();
        const s = stage.getBoundingClientRect();
        setMark({ x: a.left - s.left, y: a.top - s.top, w: a.width, h: a.height });
      }
      raf = requestAnimationFrame(tick);
    };
    tick();
    return () => cancelAnimationFrame(raf);
  }, [selected, variant]);

  const sel = WAFER_PROJECTS.find((p) => p.key === selected);

  return (
    <div>
      <div
        ref={stageRef}
        className={`relative mx-auto aspect-square w-full max-w-[540px] touch-none select-none ${dragging ? "cursor-grabbing" : "cursor-grab"}`}
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={onUp}
      >
        {!ready && <LogoLoader size={64} />}
        <div className={`absolute inset-0 transition-opacity duration-500 ${ready ? "opacity-100" : "opacity-0"}`}>
          <Variant selected={selected} rot={rot} tilt={tilt} setHover={setHover} setPinned={pin} refs={refs} />
        </div>

        {sel && mark && (
          <div className="pointer-events-none absolute inset-0">
            <span className="absolute w-px" style={{ left: mark.x + mark.w / 2, top: Math.max(8, mark.y - 46), height: Math.min(46, mark.y - 8), background: sel.color }} />
            <span
              className="absolute -translate-x-1/2 whitespace-nowrap px-2 py-1 font-mono text-[11px] text-white"
              style={{ left: mark.x + mark.w / 2, top: Math.max(0, mark.y - 70), background: sel.color }}
            >
              {sel.name}
            </span>
          </div>
        )}
      </div>

      <ul className={`mt-2 grid grid-cols-2 border-l border-t border-ink ${compact ? "" : "lg:grid-cols-4"}`}>
        {WAFER_PROJECTS.map((p) => (
          <li key={p.key} className="border-b border-r border-ink">
            <button
              type="button"
              onMouseEnter={() => setHover(p.key)}
              onMouseLeave={() => setHover(null)}
              onFocus={() => setHover(p.key)}
              onBlur={() => setHover(null)}
              onClick={() => setPinned((k) => (k === p.key ? null : p.key))}
              className={`flex h-full w-full items-start gap-3 px-4 py-4 text-left transition-colors ${selected === p.key ? "bg-card" : "hover:bg-card"}`}
              aria-pressed={pinned === p.key}
            >
              <span className="mt-1 flex h-5 w-5 shrink-0 items-center justify-center" style={{ background: p.img ? p.color : `${p.color}33`, outline: `2px solid ${p.color}` }}>
                {!p.img && (
                  <svg viewBox="0 0 10 10" className="h-3 w-3" aria-hidden="true">
                    <path d="M1 1 L9 9 M9 1 L1 9" stroke={p.color} strokeWidth="1.6" />
                  </svg>
                )}
              </span>
              <span>
                <span className="block font-serif text-xl font-semibold leading-tight">{p.name}</span>
                <span className="font-mono text-[11px] text-ink/60">{p.tag}</span>
              </span>
            </button>
          </li>
        ))}
      </ul>
      <p className="mt-2 text-right font-mono text-[11px] text-ink/50">
        <Link href="/projects" className="hover:text-brown-red">
          more on each project →
        </Link>
      </p>
    </div>
  );
}
