"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronDown, ChevronUp, X } from "lucide-react";
import { LoadingImage } from "./LogoLoader";

// rendered from hungry-chippos adc_top/layout/adc_chip_top.gds (gf180mcuD), the 544 × 556 µm core
type Layer = {
  name: string;
  file: string;
  color: string;
  gds: string;
  polygons: number;
  area: number;
  about: string;
};

const LAYERS: Layer[] = [
  { name: "nwell", file: "00-nwell", color: "#788C3C", gds: "21/0", polygons: 432, area: 3691, about: "n-type wells doped into the p substrate. every pmos transistor sits inside one" },
  { name: "active", file: "01-active", color: "#3CAA50", gds: "22/0 · 31/0 · 32/0", polygons: 3140, area: 4448, about: "the diffusion where transistors live, plus the n+ and p+ implants that turn it into sources and drains" },
  { name: "poly", file: "02-poly", color: "#DC3232", gds: "30/0", polygons: 1788, area: 705, about: "polysilicon gates. wherever poly crosses active, there's a transistor: its width sets the drive, its length the speed" },
  { name: "contact", file: "03-contact", color: "#28282A", gds: "33/0", polygons: 4907, area: 237, about: "tiny tungsten plugs that drop from metal 1 onto poly and active. almost 5,000 of them, each about 0.22 µm across" },
  { name: "metal 1", file: "04-metal1", color: "#286EE6", gds: "34/0 · 35/0", polygons: 6818, area: 3645, about: "the first wiring layer: connections inside each cell, like the flip-flops in the sar logic. via 1 climbs to metal 2" },
  { name: "metal 2", file: "05-metal2", color: "#C878E6", gds: "36/0 · 38/0", polygons: 5823, area: 9113, about: "routing between cells, including the long buses that run across the die" },
  { name: "metal 3", file: "06-metal3", color: "#1EB4BE", gds: "42/0 · 40/0", polygons: 4512, area: 8311, about: "routing that crosses over metal 2, connecting the comparator, the logic and the cap-dac" },
  { name: "mim cap", file: "07-mimcap", color: "#E69628", gds: "75/0 · 117/5", polygons: 648, area: 24291, about: "metal-insulator-metal capacitor top plates: an 18 × 18 grid of unit caps, dummies included, that forms the binary-weighted cap-dac" },
  { name: "metal 4", file: "08-metal4", color: "#E6C828", gds: "46/0 · 41/0", polygons: 9994, area: 22913, about: "wide routes near the top of the stack. via 4, about 8,900 cuts, stitches it up to metal 5" },
  { name: "metal 5", file: "09-metal5", color: "#9696A0", gds: "81/0", polygons: 1561, area: 42949, about: "the top metal: the vdd and vss supply trunks that feed every block" },
];

const DIE_AREA = 544.25 * 555.5;
const src = (l: Layer) => `/images/hc/layers/${l.file}.webp`;

/** an illustrative gf180 cross-section with the chosen layer lit */
function CrossSection({ active }: { active: number }) {
  const lit = (i: number) => (i === active ? LAYERS[i].color : "transparent");
  const edge = (i: number) => (i === active ? LAYERS[i].color : "rgba(42,30,23,0.45)");
  const r = (i: number, x: number, y: number, w: number, h: number, key: string) => (
    <rect key={key} x={x} y={y} width={w} height={h} fill={lit(i)} fillOpacity={i === active ? 0.85 : 0} stroke={edge(i)} strokeWidth={i === active ? 1.5 : 0.8} />
  );
  const metal = (i: number, y: number, bars: [number, number][]) => bars.map(([x, w], k) => r(i, x, y, w, 7, `${i}-${k}`));
  return (
    <svg viewBox="0 0 360 190" className="w-full" role="img" aria-label={`cross-section with ${LAYERS[active].name} highlighted`}>
      {/* substrate */}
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
      {/* vias */}
      {[[100, 115], [200, 115], [70, 97], [180, 97], [60, 68], [210, 68], [120, 47], [220, 47]].map(([x, y], k) => (
        <rect key={`v${k}`} x={x} y={y} width="4" height="7" fill="rgba(42,30,23,0.35)" />
      ))}
      {LAYERS.map((l, i) => {
        const y = [168, 156, 146, 134, 128, 110, 92, 78, 66, 40][i];
        return i === active ? (
          <text key={l.name} x="296" y={y + 3} fontSize="9" textAnchor="start" fill={l.color} fontFamily="monospace" fontWeight="bold">
            ← {l.name}
          </text>
        ) : null;
      })}
    </svg>
  );
}

function LayerView({ index, onClose, onStep }: { index: number; onClose: () => void; onStep: (d: number) => void }) {
  const layer = LAYERS[index];
  const [context, setContext] = useState(true);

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

  return (
    <motion.div className="fixed inset-0 z-[70] bg-ink/60 backdrop-blur-[2px]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose}>
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-label={`${layer.name} layer`}
        className="absolute inset-2 grid grid-rows-[1fr_auto] overflow-hidden border border-ink bg-paper md:inset-8 md:grid-cols-[1fr_360px] md:grid-rows-1"
        initial={{ opacity: 0, scale: 0.94, y: 30 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96, y: 16 }}
        transition={{ type: "spring", stiffness: 300, damping: 30 }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* the layer, big */}
        <div className="relative min-h-0 bg-[#0e1014]">
          {context && (
            <Image src="/images/hc/layers/composite.webp" alt="" fill sizes="70vw" className="object-contain p-4 opacity-[0.12] md:p-8" />
          )}
          <AnimatePresence mode="popLayout">
            <motion.div key={layer.file} className="absolute inset-0" initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -24 }} transition={{ duration: 0.25 }}>
              <LoadingImage src={src(layer)} alt={`${layer.name} layer of the adc`} fill sizes="70vw" className="object-contain p-4 md:p-8" wrapperClassName="h-full w-full" />
            </motion.div>
          </AnimatePresence>
          <label className="absolute bottom-2 left-3 flex items-center gap-2 font-mono text-[11px] text-white/70">
            <input type="checkbox" checked={context} onChange={(e) => setContext(e.target.checked)} className="accent-[#C00404]" />
            show the other layers faintly
          </label>
        </div>

        {/* what it is */}
        <div className="flex min-h-0 flex-col overflow-y-auto border-t border-ink p-5 md:border-l md:border-t-0">
          <div className="mb-3 flex items-start justify-between gap-3">
            <div>
              <p className="font-mono text-xs text-brown-red">
                layer {index + 1} of {LAYERS.length} · gds {layer.gds}
              </p>
              <h3 className="font-serif text-4xl font-semibold leading-tight" style={{ color: layer.color === "#28282A" ? undefined : layer.color }}>
                {layer.name}
              </h3>
            </div>
            <button onClick={onClose} className="p-1 text-ink/50 hover:text-brown-red" aria-label="close">
              <X size={22} />
            </button>
          </div>
          <p className="mb-4 leading-relaxed text-ink/80">{layer.about}</p>

          <dl className="mb-4 grid grid-cols-3 border-y border-ink/15 py-3 font-mono text-xs">
            <div>
              <dt className="text-ink/50">shapes</dt>
              <dd className="text-lg text-ink">{layer.polygons.toLocaleString()}</dd>
            </div>
            <div>
              <dt className="text-ink/50">drawn µm²</dt>
              <dd className="text-lg text-ink">{layer.area.toLocaleString()}</dd>
            </div>
            <div>
              <dt className="text-ink/50">of the die</dt>
              <dd className="text-lg text-ink">{Math.max(0.1, Math.round((layer.area / DIE_AREA) * 1000) / 10)}%</dd>
            </div>
          </dl>

          <p className="mb-1 font-mono text-xs text-ink/50">where it sits</p>
          <div className="mb-4 border border-ink/15 bg-white p-2">
            <CrossSection active={index} />
          </div>

          <div className="mt-auto flex gap-2">
            <button
              onClick={() => onStep(-1)}
              disabled={index === 0}
              className="inline-flex flex-1 items-center justify-center border border-ink px-3 py-2 text-sm font-semibold transition-colors hover:bg-ink hover:text-paper disabled:opacity-30"
            >
              <ChevronDown size={16} className="mr-1" /> down a layer
            </button>
            <button
              onClick={() => onStep(1)}
              disabled={index === LAYERS.length - 1}
              className="inline-flex flex-1 items-center justify-center border border-ink px-3 py-2 text-sm font-semibold transition-colors hover:bg-ink hover:text-paper disabled:opacity-30"
            >
              <ChevronUp size={16} className="mr-1" /> up a layer
            </button>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}

/** fig 1: the annotated adc. bring the cursor close and it fans out into its layers; click one to study it */
export default function LayerExplorer() {
  const [near, setNear] = useState(false);
  const [hover, setHover] = useState<number | null>(null);
  const [open, setOpen] = useState<number | null>(null);
  const [gap, setGap] = useState(26);
  const [touch, setTouch] = useState(false);
  const boxRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setTouch(window.matchMedia("(pointer: coarse)").matches);
    const el = boxRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setGap(Math.max(14, e.contentRect.width * 0.058)));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const step = useCallback((d: number) => setOpen((i) => (i === null ? i : Math.min(LAYERS.length - 1, Math.max(0, i + d)))), []);
  const exploded = near || open !== null;

  return (
    // the padding widens the hover zone so the stack opens as the cursor approaches
    <div
      className="-m-6 p-6 sm:-m-10 sm:p-10"
      onPointerEnter={(e) => e.pointerType === "mouse" && setNear(true)}
      onPointerLeave={(e) => e.pointerType === "mouse" && setNear(false)}
    >
      <figure className="border border-ink bg-white">
        <div className="flex items-center justify-between gap-4 border-b border-ink px-3 py-2 font-mono text-[11px] text-ink/70">
          <span>adc_top.gds</span>
          <span className="hidden sm:inline">{exploded ? "10 layers · click one to open it" : "gf180mcuD · 514.25 × 549.70 µm"}</span>
        </div>

        <div ref={boxRef} className="relative aspect-square overflow-hidden" onClick={() => touch && !near && setNear(true)}>
          {/* flat, annotated */}
          <motion.div className="absolute inset-0" animate={{ opacity: exploded ? 0 : 1, scale: exploded ? 0.92 : 1 }} transition={{ duration: 0.35 }}>
            <LoadingImage
              src="/images/hc/adc_chip_top_layout_annotated.png"
              alt="annotated layout of the hungry chippos 8-bit sar adc: cap-dac, strongarm comparator and sar logic"
              width={1600}
              height={1600}
              priority
              className="h-auto w-full"
            />
          </motion.div>

          {/* the stack */}
          <div className={`absolute inset-0 ${exploded ? "" : "pointer-events-none"}`} style={{ perspective: 1800 }}>
            <div
              className="absolute left-[44%] top-[58%] aspect-square w-[50%]"
              style={{
                transformStyle: "preserve-3d",
                transform: exploded ? "translate(-50%, -50%) rotateX(58deg) rotateZ(-42deg)" : "translate(-50%, -50%) rotateX(0deg) rotateZ(0deg)",
                transition: "transform 600ms cubic-bezier(.2,.8,.2,1)",
              }}
            >
              {LAYERS.map((l, i) => (
                <button
                  key={l.file}
                  type="button"
                  onClick={() => setOpen(i)}
                  onMouseEnter={() => setHover(i)}
                  onMouseLeave={() => setHover(null)}
                  className="absolute inset-0 outline-none"
                  style={{
                    transform: `translateZ(${exploded ? i * gap + (hover === i ? gap * 0.7 : 0) : 0}px)`,
                    opacity: exploded ? (hover === null || hover === i ? 1 : 0.35) : 0,
                    transition: `transform 520ms cubic-bezier(.2,.8,.2,1) ${exploded ? i * 45 : (LAYERS.length - i) * 25}ms, opacity 300ms ${exploded ? i * 45 : 0}ms`,
                    background: hover === i ? `${l.color}18` : "transparent",
                    outline: hover === i ? `1.5px solid ${l.color}` : "1px solid rgba(42,30,23,0.12)",
                  }}
                  aria-label={`open the ${l.name} layer`}
                  tabIndex={exploded ? 0 : -1}
                >
                  <Image src={src(l)} alt="" fill sizes="300px" className="pointer-events-none object-contain" />
                </button>
              ))}
            </div>
          </div>

          {/* layer names, top of the stack first */}
          <ol className={`absolute right-2 top-2 flex flex-col gap-0.5 transition-opacity duration-300 ${exploded ? "opacity-100" : "pointer-events-none opacity-0"}`}>
            {[...LAYERS].map((l, i) => ({ l, i })).reverse().map(({ l, i }) => (
              <li key={l.file}>
                <button
                  type="button"
                  onClick={() => setOpen(i)}
                  onMouseEnter={() => setHover(i)}
                  onMouseLeave={() => setHover(null)}
                  className={`flex w-full items-center gap-1.5 px-1.5 py-0.5 text-left font-mono text-[11px] transition-colors ${hover === i ? "bg-ink text-paper" : "bg-white/80 text-ink/75"}`}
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
