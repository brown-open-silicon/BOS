"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronDown, ChevronUp, X } from "lucide-react";
import { LoadingImage } from "./LogoLoader";

/*
 * fig 1: the hungry chippos adc, built from its real layers.
 * rendered from hungry-chippos adc_top/layout/adc_chip_top.gds (gf180mcuD), the 544 × 556 µm core.
 * flat, it reads as the finished layout; bring the cursor close and it tears open into its layers.
 */

type BlockKey = "sar" | "switches" | "caps" | "comp" | "glue" | "routing";

type Layer = {
  name: string;
  file: string;
  color: string;
  gds: string;
  about: string;
  /** shapes of this layer in each block, counted from the gds */
  shapes: Record<BlockKey, number>;
};

const LAYERS: Layer[] = [
  { name: "nwell", file: "00-nwell", color: "#788C3C", gds: "21/0", about: "n-type wells doped into the p substrate. every pmos transistor sits inside one", shapes: { sar: 385, switches: 29, caps: 0, comp: 6, glue: 12, routing: 0 } },
  { name: "active", file: "01-active", color: "#3CAA50", gds: "22/0 · 31/0 · 32/0", about: "the diffusion where transistors live, plus the n+ and p+ implants that make sources and drains", shapes: { sar: 2664, switches: 302, caps: 0, comp: 60, glue: 92, routing: 22 } },
  { name: "poly", file: "02-poly", color: "#DC3232", gds: "30/0", about: "polysilicon gates. wherever poly crosses active, there's a transistor", shapes: { sar: 1535, switches: 175, caps: 0, comp: 22, glue: 56, routing: 0 } },
  { name: "contact", file: "03-contact", color: "#28282A", gds: "33/0", about: "tiny plugs, about 0.22 µm across, that drop from metal 1 onto poly and active", shapes: { sar: 2416, switches: 2319, caps: 0, comp: 63, glue: 98, routing: 11 } },
  { name: "metal 1", file: "04-metal1", color: "#286EE6", gds: "34/0 · 35/0", about: "the first wiring layer: the connections inside each cell. via 1 climbs to metal 2", shapes: { sar: 5692, switches: 673, caps: 111, comp: 125, glue: 184, routing: 33 } },
  { name: "metal 2", file: "05-metal2", color: "#C878E6", gds: "36/0 · 38/0", about: "routing between cells, including the long buses that run across the die", shapes: { sar: 3781, switches: 422, caps: 1328, comp: 41, glue: 96, routing: 155 } },
  { name: "metal 3", file: "06-metal3", color: "#1EB4BE", gds: "42/0 · 40/0", about: "routing that crosses over metal 2, tying the comparator, the logic and the cap-dac together", shapes: { sar: 2508, switches: 380, caps: 1252, comp: 29, glue: 69, routing: 274 } },
  { name: "mim cap", file: "07-mimcap", color: "#E69628", gds: "75/0 · 117/5", about: "metal-insulator-metal capacitor plates: an 18 × 18 grid of unit caps, dummies included, that forms the binary-weighted cap-dac", shapes: { sar: 0, switches: 0, caps: 648, comp: 0, glue: 0, routing: 0 } },
  { name: "metal 4", file: "08-metal4", color: "#E6C828", gds: "46/0 · 41/0", about: "wide routes near the top of the stack. almost all of it wires up the capacitor array", shapes: { sar: 87, switches: 175, caps: 9396, comp: 16, glue: 3, routing: 317 } },
  { name: "metal 5", file: "09-metal5", color: "#9696A0", gds: "81/0", about: "the top metal: the vdd and vss supply trunks that feed every block", shapes: { sar: 2, switches: 113, caps: 1312, comp: 3, glue: 0, routing: 131 } },
];

// block outlines in % of the core (from the gds cell placements)
const BLOCKS: { key: BlockKey; name: string; box?: [number, number, number, number] }[] = [
  { key: "sar", name: "sar logic", box: [15.6, 69.5, 82.5, 23.4] },
  { key: "switches", name: "cap-dac switches", box: [14.7, 1.0, 81.4, 48.6] },
  { key: "caps", name: "capacitor array", box: [59.0, 9.6, 25.4, 30.9] },
  { key: "comp", name: "comparator", box: [77.2, 56.1, 15.3, 8.9] },
  { key: "glue", name: "glue", box: [62.6, 59.2, 7.5, 3.2] },
  { key: "routing", name: "routing and i/o" },
];

const N = LAYERS.length;
const src = (l: Layer) => `/images/hc/layers/${l.file}.webp`;
const total = (l: Layer) => Object.values(l.shapes).reduce((a, b) => a + b, 0);

/* ---------------- the inspector ---------------- */

function CrossSection({ active }: { active: number }) {
  const lit = (i: number) => (i === active ? LAYERS[i].color : "transparent");
  const edge = (i: number) => (i === active ? LAYERS[i].color : "rgba(42,30,23,0.4)");
  const r = (i: number, x: number, y: number, w: number, h: number, key: string) => (
    <rect key={key} x={x} y={y} width={w} height={h} fill={lit(i)} fillOpacity={i === active ? 0.85 : 0} stroke={edge(i)} strokeWidth={i === active ? 1.5 : 0.8} />
  );
  const metal = (i: number, y: number, bars: [number, number][]) => bars.map(([x, w], k) => r(i, x, y, w, 7, `${i}-${k}`));
  const labelY = [168, 156, 146, 134, 128, 110, 92, 78, 66, 40];
  return (
    <svg viewBox="0 0 360 190" className="w-full" role="img" aria-label={`cross-section with ${LAYERS[active].name} highlighted`}>
      <rect x="10" y="150" width="280" height="34" fill="rgba(42,30,23,0.06)" stroke="rgba(42,30,23,0.3)" strokeWidth="0.8" />
      <text x="16" y="178" fontSize="8" fill="rgba(42,30,23,0.5)" fontFamily="monospace">p-substrate</text>
      {r(0, 160, 150, 120, 26, "nw")}
      {[[30, 40], [90, 40], [180, 40], [235, 40]].map(([x, w], k) => r(1, x, 150, w, 6, `act${k}`))}
      {[[62, 16], [212, 16]].map(([x, w], k) => r(2, x, 140, w, 9, `poly${k}`))}
      {[[42, 4], [106, 4], [192, 4], [256, 4], [68, 4], [218, 4]].map(([x, w], k) => r(3, x, 130, w, 10, `ct${k}`))}
      {metal(4, 122, [[34, 22], [98, 22], [184, 22], [248, 22], [62, 16], [212, 16]])}
      {metal(5, 104, [[30, 120], [170, 110]])}
      {metal(6, 86, [[50, 40], [150, 130]])}
      {r(7, 165, 74, 100, 4, "mim")}
      {metal(8, 60, [[40, 230]])}
      {r(9, 20, 30, 260, 16, "m5")}
      {[[100, 115], [200, 115], [70, 97], [180, 97], [60, 68], [210, 68], [120, 47], [220, 47]].map(([x, y], k) => (
        <rect key={`v${k}`} x={x} y={y} width="4" height="7" fill="rgba(42,30,23,0.35)" />
      ))}
      <text x="296" y={labelY[active] + 3} fontSize="9" fill={LAYERS[active].color} fontFamily="monospace" fontWeight="bold">
        ← {LAYERS[active].name}
      </text>
    </svg>
  );
}

/** where this layer's shapes are, block by block */
function BlockBars({ layer }: { layer: Layer }) {
  const max = Math.max(...Object.values(layer.shapes), 1);
  const sum = total(layer);
  return (
    <ul className="space-y-1">
      {BLOCKS.map((b) => {
        const n = layer.shapes[b.key];
        return (
          <li key={b.key} className="grid grid-cols-[112px_1fr_44px] items-center gap-2 font-mono text-[11px]">
            <span className={n ? "text-ink/80" : "text-ink/35"}>{b.name}</span>
            <span className="h-2.5 bg-ink/5">
              <span className="block h-full" style={{ width: `${(n / max) * 100}%`, background: layer.color === "#28282A" ? "#6b6b70" : layer.color }} />
            </span>
            <span className="text-right text-ink/60">{n ? `${Math.round((n / sum) * 100)}%` : "–"}</span>
          </li>
        );
      })}
    </ul>
  );
}

function LayerView({ index, onClose, onStep }: { index: number; onClose: () => void; onStep: (d: number) => void }) {
  const layer = LAYERS[index];
  const [context, setContext] = useState(true);
  const [hoverBlock, setHoverBlock] = useState<BlockKey | null>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowUp" || e.key === "ArrowRight") onStep(1);
      if (e.key === "ArrowDown" || e.key === "ArrowLeft") onStep(-1);
    };
    window.addEventListener("keydown", onKey);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = overflow;
    };
  }, [onClose, onStep]);

  const main = BLOCKS.filter((b) => layer.shapes[b.key] > 0).sort((a, b) => layer.shapes[b.key] - layer.shapes[a.key])[0];

  return (
    <motion.div className="fixed inset-0 z-[70] flex items-center justify-center bg-ink/55 p-3 backdrop-blur-[2px]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose}>
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-label={`${layer.name} layer`}
        className="grid h-[min(640px,90vh)] w-[min(1000px,96vw)] grid-rows-[minmax(0,1fr)_minmax(0,1fr)] overflow-hidden border border-ink bg-paper shadow-[8px_8px_0_0_rgba(42,30,23,0.85)] md:grid-cols-[minmax(0,1fr)_330px] md:grid-rows-1"
        initial={{ opacity: 0, scale: 0.92, y: 24 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 12 }}
        transition={{ type: "spring", stiffness: 260, damping: 28 }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* the layer, annotated */}
        <div className="relative flex min-h-0 items-center justify-center bg-[#0e1014] p-3">
          <div className="relative aspect-[1200/1225] h-full max-w-full">
            {context && <Image src="/images/hc/layers/composite.webp" alt="" fill sizes="600px" className="object-fill opacity-[0.13]" />}
            <AnimatePresence mode="popLayout">
              <motion.div key={layer.file} className="absolute inset-0" initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -18 }} transition={{ duration: 0.25 }}>
                <LoadingImage src={src(layer)} alt={`${layer.name} layer of the adc`} fill sizes="600px" className="object-fill" wrapperClassName="h-full w-full" />
              </motion.div>
            </AnimatePresence>
            {BLOCKS.filter((b) => b.box).map((b) => {
              const n = layer.shapes[b.key];
              const [x, y, w, h] = b.box!;
              const on = hoverBlock === b.key;
              return (
                <div
                  key={b.key}
                  className="absolute transition-opacity"
                  style={{ left: `${x}%`, top: `${y}%`, width: `${w}%`, height: `${h}%`, opacity: n ? 1 : 0.35 }}
                  onMouseEnter={() => setHoverBlock(b.key)}
                  onMouseLeave={() => setHoverBlock(null)}
                >
                  <span className="absolute inset-0 border border-dashed" style={{ borderColor: on ? "#fff" : "rgba(255,255,255,0.55)" }} />
                  <span
                    className={`absolute whitespace-nowrap px-1 font-mono text-[10px] leading-4 ${b.key === "comp" ? "right-0" : "left-0"}`}
                    style={{ top: b.key === "glue" || b.key === "comp" ? "100%" : 0, background: on ? "#fff" : "rgba(14,16,20,0.8)", color: on ? "#0e1014" : "#fff" }}
                  >
                    {b.name}
                    {n > 0 && <span style={{ color: on ? layer.color : layer.color === "#28282A" ? "#bbb" : layer.color }}> · {n.toLocaleString()}</span>}
                  </span>
                </div>
              );
            })}
          </div>
          <label className="absolute bottom-2 left-3 flex items-center gap-2 font-mono text-[11px] text-white/70">
            <input type="checkbox" checked={context} onChange={(e) => setContext(e.target.checked)} className="accent-[#C00404]" />
            faint other layers
          </label>
        </div>

        {/* what it is */}
        <div className="flex min-h-0 flex-col overflow-y-auto border-t border-ink p-4 md:border-l md:border-t-0">
          <div className="mb-2 flex items-start justify-between gap-3">
            <div>
              <p className="font-mono text-[11px] text-brown-red">
                layer {index + 1} of {N} · gds {layer.gds}
              </p>
              <h3 className="font-serif text-3xl font-semibold leading-tight" style={{ color: layer.color === "#28282A" ? undefined : layer.color }}>
                {layer.name}
              </h3>
            </div>
            <button onClick={onClose} className="p-1 text-ink/50 hover:text-brown-red" aria-label="close">
              <X size={20} />
            </button>
          </div>
          <p className="mb-3 text-sm leading-relaxed text-ink/80">
            {layer.about}. {total(layer).toLocaleString()} shapes, most of them in the {main.name}
          </p>

          <p className="mb-1 font-mono text-[11px] text-ink/50">where its shapes are</p>
          <div className="mb-3">
            <BlockBars layer={layer} />
          </div>

          <p className="mb-1 font-mono text-[11px] text-ink/50">where it sits in the stack</p>
          <div className="mb-3 border border-ink/15 bg-white p-1.5">
            <CrossSection active={index} />
          </div>

          <div className="mt-auto flex gap-2">
            <button onClick={() => onStep(-1)} disabled={index === 0} className="inline-flex flex-1 items-center justify-center border border-ink px-2 py-1.5 text-sm font-semibold transition-colors hover:bg-ink hover:text-paper disabled:opacity-30">
              <ChevronDown size={16} className="mr-1" /> down
            </button>
            <button onClick={() => onStep(1)} disabled={index === N - 1} className="inline-flex flex-1 items-center justify-center border border-ink px-2 py-1.5 text-sm font-semibold transition-colors hover:bg-ink hover:text-paper disabled:opacity-30">
              <ChevronUp size={16} className="mr-1" /> up
            </button>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}

/* ---------------- the figure ---------------- */

const DEMO_AFTER_MS = 12000;
const DEMO_HOLD_MS = 4500;
const DEMO_KEY = "bos-layers-demo";

export default function LayerExplorer() {
  const [near, setNear] = useState(false);
  const [demo, setDemo] = useState(false);
  const [hover, setHover] = useState<number | null>(null);
  const [open, setOpen] = useState<number | null>(null);
  const [w, setW] = useState(480);
  const [touch, setTouch] = useState(false);
  const boxRef = useRef<HTMLDivElement>(null);
  const touched = useRef(false);
  const enterT = useRef<ReturnType<typeof setTimeout>>(undefined);
  const leaveT = useRef<ReturnType<typeof setTimeout>>(undefined);
  const hoverT = useRef<ReturnType<typeof setTimeout>>(undefined);

  const exploded = near || demo || open !== null;

  useEffect(() => {
    setTouch(window.matchMedia("(pointer: coarse)").matches);
    const el = boxRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setW(e.contentRect.width));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // once per visit: if nobody has touched it, open it by itself for a few seconds
  useEffect(() => {
    if (sessionStorage.getItem(DEMO_KEY)) return;
    const el = boxRef.current;
    let visible = false;
    let due = false;
    let holdT: ReturnType<typeof setTimeout>;
    const run = () => {
      if (touched.current || sessionStorage.getItem(DEMO_KEY)) return;
      sessionStorage.setItem(DEMO_KEY, "1");
      setDemo(true);
      holdT = setTimeout(() => setDemo(false), DEMO_HOLD_MS);
    };
    const io = new IntersectionObserver(
      ([e]) => {
        visible = e.intersectionRatio > 0.5;
        if (visible && due) run();
      },
      { threshold: [0, 0.5, 1] },
    );
    if (el) io.observe(el);
    const t = setTimeout(() => {
      due = true;
      if (visible) run();
    }, DEMO_AFTER_MS);
    return () => {
      clearTimeout(t);
      clearTimeout(holdT);
      io.disconnect();
    };
  }, []);

  // hover intent: a short wait before opening, a longer one before closing, so it doesn't flap
  const onEnter = (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    touched.current = true;
    clearTimeout(leaveT.current);
    enterT.current = setTimeout(() => setNear(true), 140);
  };
  const onLeave = (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    clearTimeout(enterT.current);
    leaveT.current = setTimeout(() => {
      setNear(false);
      setHover(null);
    }, 350);
  };

  // which plate is under the cursor; a short grace period stops flicker across the gaps
  const plateEnter = (i: number) => {
    clearTimeout(hoverT.current);
    setHover(i);
  };
  const plateLeave = () => {
    clearTimeout(hoverT.current);
    hoverT.current = setTimeout(() => setHover(null), 90);
  };

  const step = useCallback((d: number) => setOpen((i) => (i === null ? i : Math.min(N - 1, Math.max(0, i + d)))), []);

  // geometry: the stack shrinks to half size, tilts, and spreads; centered in the frame
  const s = 0.5;
  const gap = w * 0.052; // screen px between plates
  const tilt = 58;
  const rise = (N - 1) * gap * Math.sin((tilt * Math.PI) / 180);
  const legendW = 92;
  const planeT = exploded
    ? `translate(${-legendW / 2}px, ${rise / 2}px) scale3d(${s}, ${s}, ${s}) rotateX(${tilt}deg) rotateZ(-42deg)`
    : "none";
  const focus = open ?? hover;

  return (
    <div className="-m-6 p-6 sm:-m-10 sm:p-10" onPointerEnter={onEnter} onPointerLeave={onLeave}>
      <figure className="border border-ink bg-white">
        <div className="flex items-center justify-between gap-4 border-b border-ink px-3 py-2 font-mono text-[11px] text-ink/70">
          <span>adc_top.gds</span>
          <span className="hidden sm:inline">{exploded ? `${N} layers · click one to open it` : "gf180mcuD · 544 × 556 µm"}</span>
        </div>

        <div
          ref={boxRef}
          className="relative aspect-[1200/1225] overflow-hidden bg-white"
          onClick={() => {
            touched.current = true;
            if (touch && !near) setNear(true);
          }}
        >
          {/* the stack: flat it is the finished layout; open it is ten plates */}
          <div className="absolute inset-0" style={{ perspective: 2200 }}>
            <div
              className="absolute inset-0"
              style={{
                transformStyle: "preserve-3d",
                transform: planeT,
                transition: `transform 1000ms cubic-bezier(.65,0,.35,1) ${exploded ? 250 : 450}ms`,
              }}
            >
              {LAYERS.map((l, i) => {
                const dim = exploded && focus !== null && focus !== i;
                return (
                  <button
                    key={l.file}
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      if (exploded) setOpen(i);
                    }}
                    onMouseEnter={() => exploded && plateEnter(i)}
                    onMouseLeave={plateLeave}
                    tabIndex={exploded ? 0 : -1}
                    aria-label={`open the ${l.name} layer`}
                    className={`absolute inset-0 outline-none ${exploded ? "cursor-pointer" : "pointer-events-none"}`}
                    style={{
                      transformStyle: "preserve-3d",
                      // a hair of depth when flat keeps the plates painting in order
                      transform: `translateZ(${exploded ? (i * gap) / s : i * 0.6}px)`,
                      transition: `transform 900ms cubic-bezier(.3,.7,.2,1) ${exploded ? 750 + i * 70 : (N - 1 - i) * 40}ms, opacity 250ms`,
                      opacity: dim ? 0.1 : 1,
                    }}
                  >
                    {/* the plate: see-through when flat so the layers add up, solid when apart */}
                    <span
                      className="absolute inset-0"
                      style={{
                        background: i === 0 || exploded ? "#fbf9f5" : "rgba(251,249,245,0)",
                        boxShadow: exploded ? `inset 0 0 0 ${focus === i ? 3 : 1.5}px ${l.color}` : "none",
                        transition: `background-color 400ms ${exploded ? 750 + i * 70 : 0}ms, box-shadow 200ms`,
                      }}
                    />
                    {/* plate thickness */}
                    <span
                      className="absolute inset-0"
                      style={{ background: l.color, transform: "translateZ(-6px)", opacity: exploded ? 0.9 : 0, transition: `opacity 300ms ${exploded ? 750 + i * 70 : 0}ms` }}
                    />
                    <Image src={src(l)} alt="" fill sizes="(min-width: 1024px) 520px, 90vw" priority={i === 0} className="pointer-events-none object-fill" />
                  </button>
                );
              })}
            </div>
          </div>

          {/* labels on the flat layout, gone once it opens */}
          <div className={`pointer-events-none absolute inset-0 transition-opacity duration-300 ${exploded ? "opacity-0" : "opacity-100"}`}>
            {BLOCKS.filter((b) => b.box).map((b) => {
              const [x, y, bw, bh] = b.box!;
              return (
                <div key={b.key} className="absolute" style={{ left: `${x}%`, top: `${y}%`, width: `${bw}%`, height: `${bh}%` }}>
                  <span className="absolute inset-0 border border-ink/50" />
                  <span
                    className={`absolute whitespace-nowrap bg-ink px-1 font-mono text-[10px] leading-4 text-paper ${b.key === "comp" ? "right-0" : "left-0"}`}
                    style={{ top: b.key === "glue" || b.key === "comp" ? "100%" : 0 }}
                  >
                    {b.name}
                  </span>
                </div>
              );
            })}
          </div>

          {/* layer names, top of the stack first */}
          <ol
            className={`absolute right-2 top-2 flex flex-col gap-0.5 transition-opacity duration-300 ${exploded ? "opacity-100" : "pointer-events-none opacity-0"}`}
            style={{ width: legendW - 8, transitionDelay: exploded ? "900ms" : "0ms" }}
          >
            {LAYERS.map((l, i) => ({ l, i }))
              .reverse()
              .map(({ l, i }) => (
                <li key={l.file}>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setOpen(i);
                    }}
                    onMouseEnter={() => plateEnter(i)}
                    onMouseLeave={plateLeave}
                    className={`flex w-full items-center gap-1.5 px-1.5 py-0.5 text-left font-mono text-[11px] transition-colors ${focus === i ? "bg-ink text-paper" : "bg-white/90 text-ink/75"}`}
                    tabIndex={exploded ? 0 : -1}
                  >
                    <span className="h-2.5 w-2.5 shrink-0" style={{ background: l.color }} />
                    {l.name}
                  </button>
                </li>
              ))}
          </ol>

          {touch && !exploded && (
            <span className="pointer-events-none absolute bottom-2 right-2 bg-ink px-2 py-1 font-mono text-[11px] text-paper">tap to see the layers</span>
          )}
        </div>

        <figcaption className="border-t border-ink px-3 py-2 text-sm text-ink/75">
          <span className="font-mono text-[11px] text-brown-red">fig 1</span> hungry chippos, our 8-bit sar adc for the ieee sscs chipathon · every box is a student-designed block
        </figcaption>
      </figure>

      <AnimatePresence>{open !== null && <LayerView index={open} onClose={() => setOpen(null)} onStep={step} />}</AnimatePresence>
    </div>
  );
}
