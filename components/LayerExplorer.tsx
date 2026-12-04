"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronDown, ChevronUp, X } from "lucide-react";
import { layerTheme, type LayerThemeKey } from "./layer-themes";
import { useDarkMode } from "./useDarkMode";

/*
 * fig 1: the hungry chippos adc, built from its real layers.
 * rendered from hungry-chippos adc_top/layout/adc_chip_top.gds (gf180mcuD), the 544 × 556 µm core.
 * each layer is a white mask tinted by the theme. flat, they add up to the finished layout;
 * bring the cursor close and it tears open into its layers.
 */

type BlockKey = "sar" | "switches" | "caps" | "comp" | "glue" | "routing";

type LayerData = {
  name: string;
  file: string;
  gds: string;
  about: string;
  /** shapes of this layer in each block, counted from the gds */
  shapes: Record<BlockKey, number>;
};
type Layer = LayerData & { color: string };

const LAYER_DATA: LayerData[] = [
  { name: "nwell", file: "00-nwell", gds: "21/0", about: "n-type wells doped into the p substrate. every pmos transistor sits inside one", shapes: { sar: 385, switches: 29, caps: 0, comp: 6, glue: 12, routing: 0 } },
  { name: "active", file: "01-active", gds: "22/0 · 31/0 · 32/0", about: "the diffusion where transistors live, plus the n+ and p+ implants that make sources and drains", shapes: { sar: 2664, switches: 302, caps: 0, comp: 60, glue: 92, routing: 22 } },
  { name: "poly", file: "02-poly", gds: "30/0", about: "polysilicon gates. wherever poly crosses active, there's a transistor", shapes: { sar: 1535, switches: 175, caps: 0, comp: 22, glue: 56, routing: 0 } },
  { name: "contact", file: "03-contact", gds: "33/0", about: "tiny plugs, about 0.22 µm across, that drop from metal 1 onto poly and active", shapes: { sar: 2416, switches: 2319, caps: 0, comp: 63, glue: 98, routing: 11 } },
  { name: "metal 1", file: "04-metal1", gds: "34/0 · 35/0", about: "the first wiring layer: the connections inside each cell. via 1 climbs to metal 2", shapes: { sar: 5692, switches: 673, caps: 111, comp: 125, glue: 184, routing: 33 } },
  { name: "metal 2", file: "05-metal2", gds: "36/0 · 38/0", about: "routing between cells, including the long buses that run across the die", shapes: { sar: 3781, switches: 422, caps: 1328, comp: 41, glue: 96, routing: 155 } },
  { name: "metal 3", file: "06-metal3", gds: "42/0 · 40/0", about: "routing that crosses over metal 2, tying the comparator, the logic and the cap-dac together", shapes: { sar: 2508, switches: 380, caps: 1252, comp: 29, glue: 69, routing: 274 } },
  { name: "mim cap", file: "07-mimcap", gds: "75/0 · 117/5", about: "metal-insulator-metal capacitor plates: an 18 × 18 grid of unit caps, dummies included, that forms the binary-weighted cap-dac", shapes: { sar: 0, switches: 0, caps: 648, comp: 0, glue: 0, routing: 0 } },
  { name: "metal 4", file: "08-metal4", gds: "46/0 · 41/0", about: "wide routes near the top of the stack. almost all of it wires up the capacitor array", shapes: { sar: 87, switches: 175, caps: 9396, comp: 16, glue: 3, routing: 317 } },
  { name: "metal 5", file: "09-metal5", gds: "81/0", about: "the top metal: the vdd and vss supply trunks that feed every block", shapes: { sar: 2, switches: 113, caps: 1312, comp: 3, glue: 0, routing: 131 } },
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

const N = LAYER_DATA.length;

function luminance(hex: string) {
  const v = parseInt(hex.slice(1), 16);
  const c = [(v >> 16) & 255, (v >> 8) & 255, v & 255].map((x) => {
    const s = x / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
}
const total = (l: LayerData) => Object.values(l.shapes).reduce((a, b) => a + b, 0);

/** one layer: its white mask, tinted */
function Mask({ layer, className = "", style }: { layer: Layer; className?: string; style?: React.CSSProperties }) {
  const url = `url(/images/hc/masks/${layer.file}.webp)`;
  return (
    <span
      className={`pointer-events-none absolute inset-0 ${className}`}
      style={{
        backgroundColor: layer.color,
        WebkitMaskImage: url,
        maskImage: url,
        WebkitMaskSize: "100% 100%",
        maskSize: "100% 100%",
        WebkitMaskRepeat: "no-repeat",
        maskRepeat: "no-repeat",
        ...style,
      }}
    />
  );
}

/* ---------------- the inspector ---------------- */

function CrossSection({ layers, active }: { layers: Layer[]; active: number }) {
  const lit = (i: number) => (i === active ? layers[i].color : "transparent");
  const edge = (i: number) => (i === active ? layers[i].color : "rgb(var(--c-ink) / 0.4)");
  const r = (i: number, x: number, y: number, w: number, h: number, key: string) => (
    <rect key={key} x={x} y={y} width={w} height={h} fill={lit(i)} fillOpacity={i === active ? 0.85 : 0} stroke={edge(i)} strokeWidth={i === active ? 1.5 : 0.8} />
  );
  const metal = (i: number, y: number, bars: [number, number][]) => bars.map(([x, w], k) => r(i, x, y, w, 7, `${i}-${k}`));
  const labelY = [168, 156, 146, 134, 128, 110, 92, 78, 66, 40];
  return (
    <svg viewBox="0 0 360 190" className="w-full" role="img" aria-label={`cross-section with ${layers[active].name} highlighted`}>
      <rect x="10" y="150" width="280" height="34" fill="rgb(var(--c-ink) / 0.06)" stroke="rgb(var(--c-ink) / 0.3)" strokeWidth="0.8" />
      <text x="16" y="178" fontSize="8" fill="rgb(var(--c-ink) / 0.5)" fontFamily="var(--font-mono), monospace">p-substrate</text>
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
        <rect key={`v${k}`} x={x} y={y} width="4" height="7" fill="rgb(var(--c-ink) / 0.35)" />
      ))}
      <text x="296" y={labelY[active] + 3} fontSize="9" fill="rgb(var(--c-ink))" fontFamily="var(--font-mono), monospace" fontWeight="bold">
        ← {layers[active].name}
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
              <span className="block h-full outline outline-1 -outline-offset-1 outline-ink/25" style={{ width: `${(n / max) * 100}%`, background: layer.color }} />
            </span>
            <span className="text-right text-ink/60">{n ? `${Math.round((n / sum) * 100)}%` : "–"}</span>
          </li>
        );
      })}
    </ul>
  );
}

function LayerView({ layers, index, plate, onClose, onStep }: { layers: Layer[]; index: number; plate: string; onClose: () => void; onStep: (d: number) => void }) {
  const layer = layers[index];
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
    <motion.div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/55 p-3 backdrop-blur-[2px]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose}>
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-label={`${layer.name} layer`}
        className="grid h-[min(640px,90vh)] w-[min(1000px,96vw)] grid-rows-[minmax(0,1fr)_minmax(0,1fr)] overflow-hidden border border-ink bg-paper shadow-[8px_8px_0_0_rgb(var(--c-ink)/0.85)] md:grid-cols-[minmax(0,1fr)_330px] md:grid-rows-1"
        initial={{ opacity: 0, scale: 0.92, y: 24 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 12 }}
        transition={{ type: "spring", stiffness: 260, damping: 28 }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* the layer, annotated */}
        <div className="relative flex min-h-0 items-center justify-center bg-[#0e1014] p-3">
          <div className="relative aspect-[1200/1225] h-full max-w-full" style={{ background: plate }}>
            {context && layers.map((l, i) => (i === index ? null : <Mask key={l.file} layer={l} style={{ opacity: 0.12 }} />))}
            <AnimatePresence mode="popLayout">
              <motion.div key={layer.file} className="absolute inset-0" initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -18 }} transition={{ duration: 0.25 }}>
                <Mask layer={layer} />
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
                  <span className="absolute inset-0 border border-dashed" style={{ borderColor: on ? "#C00404" : "rgba(120,120,130,0.8)" }} />
                  <span
                    className={`absolute whitespace-nowrap px-1 font-mono text-[10px] leading-4 ${b.key === "comp" ? "right-0" : "left-0"}`}
                    style={{ top: b.key === "glue" || b.key === "comp" ? "100%" : 0, background: on ? "#C00404" : "rgba(14,16,20,0.85)", color: "#fff" }}
                  >
                    {b.name}
                    {n > 0 && <span className="opacity-80"> · {n.toLocaleString()}</span>}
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
              <h3 className="flex items-center gap-2 tracking-tight text-3xl font-semibold leading-tight">
                <span className="h-5 w-5 shrink-0 border border-ink/30" style={{ background: layer.color }} />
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
          <div className="mb-3 border border-ink/15 bg-card p-1.5">
            <CrossSection layers={layers} active={index} />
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

export default function LayerExplorer({ theme = "classic", demo: allowDemo = true, caption = true }: { theme?: LayerThemeKey; demo?: boolean; caption?: boolean }) {
  const dark = useDarkMode();
  const t = layerTheme(theme);
  const plate = dark ? t.plate.dark : t.plate.light;
  // near-black layers (contacts in most themes) would vanish on a dark plate, so they lighten in dark mode
  const layers: Layer[] = useMemo(
    () => LAYER_DATA.map((l, i) => ({ ...l, color: dark && luminance(t.colors[i]) < 0.08 && luminance(plate) < 0.2 ? "#d9d4cc" : t.colors[i] })),
    [t, dark, plate],
  );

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
  const raf = useRef(0);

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
    if (!allowDemo || sessionStorage.getItem(DEMO_KEY)) return;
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
    const timer = setTimeout(() => {
      due = true;
      if (visible) run();
    }, DEMO_AFTER_MS);
    return () => {
      clearTimeout(timer);
      clearTimeout(holdT);
      io.disconnect();
    };
  }, [allowDemo]);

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

  // which plate is under the pointer, read straight from the page on every move,
  // so a fast sweep lands on the right plate instead of replaying enter/leave events
  const onBoxMove = (e: React.PointerEvent) => {
    if (!exploded || open !== null) return;
    const { clientX: x, clientY: y } = e;
    cancelAnimationFrame(raf.current);
    raf.current = requestAnimationFrame(() => {
      const hit = document.elementFromPoint(x, y)?.closest("[data-plate]");
      const i = hit ? Number(hit.getAttribute("data-plate")) : null;
      setHover((h) => (h === i ? h : i));
    });
  };
  const onBoxLeave = () => {
    cancelAnimationFrame(raf.current);
    setHover(null);
  };

  const step = useCallback((d: number) => setOpen((i) => (i === null ? i : Math.min(N - 1, Math.max(0, i + d)))), []);

  // closing the inspector folds the stack back up; if the pointer is still over the figure,
  // the next move opens it again (the inspector sits inside the hover zone, so no leave event fires)
  // on a phone the pancakes stay open after closing a layer, so you can tap the next one
  const closeView = useCallback(() => {
    clearTimeout(enterT.current);
    setOpen(null);
    setHover(null);
    if (!touch) setNear(false);
  }, [touch]);
  const onWrapMove = (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse" || near || open !== null) return;
    clearTimeout(leaveT.current);
    clearTimeout(enterT.current);
    enterT.current = setTimeout(() => setNear(true), 140);
  };

  // geometry: the stack shrinks to half size, tilts, and spreads; centered in the frame
  const narrow = w < 420;
  const s = narrow ? 0.43 : 0.5; // smaller on phones so the stack clears the layer list
  const gap = w * (narrow ? 0.045 : 0.052); // screen px between plates
  const tilt = 58;
  const rise = (N - 1) * gap * Math.sin((tilt * Math.PI) / 180);
  const legendW = narrow ? 84 : 92;
  const planeT = exploded
    ? `translate(${-legendW / 2}px, ${rise / 2}px) scale3d(${s}, ${s}, ${s}) rotateX(${tilt}deg) rotateZ(-42deg)`
    : "none";
  const focus = open ?? hover;

  return (
    <div className="-m-6 p-6 sm:-m-10 sm:p-10" onPointerEnter={onEnter} onPointerLeave={onLeave} onPointerMove={onWrapMove}>
      <figure className="border border-ink bg-card">
        <div className="flex items-center justify-between gap-4 border-b border-ink px-3 py-2 font-mono text-[11px] text-ink/70">
          <span>adc_top.gds</span>
          <span className="hidden sm:inline">{exploded ? `${N} layers · click one to open it` : "gf180mcuD · 544 × 556 µm"}</span>
        </div>

        <div
          ref={boxRef}
          className="relative aspect-[1200/1225] overflow-hidden"
          style={{ background: exploded ? "transparent" : plate, transition: "background-color 400ms" }}
          onPointerMove={onBoxMove}
          onPointerLeave={onBoxLeave}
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
              {layers.map((l, i) => {
                const dim = exploded && focus !== null && focus !== i;
                return (
                  <button
                    key={l.file}
                    type="button"
                    data-plate={i}
                    onClick={(e) => {
                      e.stopPropagation();
                      if (exploded) setOpen(i);
                    }}
                    tabIndex={exploded ? 0 : -1}
                    aria-label={`open the ${l.name} layer`}
                    className={`absolute inset-0 outline-none ${exploded ? "cursor-pointer" : "pointer-events-none"}`}
                    style={{
                      transformStyle: "preserve-3d",
                      // a hair of depth when flat keeps the plates painting in order
                      transform: `translateZ(${exploded ? (i * gap) / s : i * 0.6}px)`,
                      transition: `transform 900ms cubic-bezier(.3,.7,.2,1) ${exploded ? 750 + i * 70 : (N - 1 - i) * 40}ms, opacity 110ms`,
                      opacity: dim ? 0.1 : 1,
                    }}
                  >
                    {/* the plate: see-through when flat so the layers add up, solid when apart */}
                    <span
                      className="absolute inset-0"
                      style={{
                        background: exploded ? plate : "transparent",
                        boxShadow: exploded ? `inset 0 0 0 ${focus === i ? 3 : 1.5}px ${l.color}` : "none",
                        transition: `background-color 400ms ${exploded ? 750 + i * 70 : 0}ms, box-shadow 120ms`,
                      }}
                    />
                    {/* plate thickness */}
                    <span
                      className="absolute inset-0"
                      style={{ background: l.color, transform: "translateZ(-6px)", opacity: exploded ? 0.9 : 0, transition: `opacity 300ms ${exploded ? 750 + i * 70 : 0}ms` }}
                    />
                    <Mask layer={l} />
                  </button>
                );
              })}
            </div>
          </div>

          {/* labels on the flat layout; they wait for the stack to finish closing before coming back */}
          <div
            className={`pointer-events-none absolute inset-0 transition-opacity ${exploded ? "opacity-0 duration-200" : "opacity-100 duration-300"}`}
            style={{ transitionDelay: exploded ? "0ms" : "1500ms" }}
          >
            {BLOCKS.filter((b) => b.box).map((b) => {
              const [x, y, bw, bh] = b.box!;
              return (
                <div key={b.key} className="absolute" style={{ left: `${x}%`, top: `${y}%`, width: `${bw}%`, height: `${bh}%` }}>
                  <span className="absolute inset-0 border border-[#2A1E17]/50" />
                  <span
                    className={`absolute whitespace-nowrap bg-[#2A1E17] px-1 font-mono text-[10px] leading-4 text-[#F3EEE6] ${b.key === "comp" ? "right-0" : "left-0"}`}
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
            {layers
              .map((l, i) => ({ l, i }))
              .reverse()
              .map(({ l, i }) => (
                <li key={l.file}>
                  <button
                    type="button"
                    data-plate={i}
                    onClick={(e) => {
                      e.stopPropagation();
                      setOpen(i);
                    }}
                    className={`flex w-full items-center gap-1.5 px-1.5 py-0.5 text-left font-mono text-[11px] transition-colors duration-75 ${focus === i ? "bg-ink text-paper" : "bg-card/90 text-ink/75"}`}
                    tabIndex={exploded ? 0 : -1}
                  >
                    <span className="h-2.5 w-2.5 shrink-0 border border-ink/20" style={{ background: l.color }} />
                    {l.name}
                  </button>
                </li>
              ))}
          </ol>

          {touch && !exploded && (
            <span className="pointer-events-none absolute bottom-2 right-2 bg-ink px-2 py-1 font-mono text-[11px] text-paper">tap to see the layers</span>
          )}
        </div>

        {caption && (
          <figcaption className="border-t border-ink px-3 py-2 text-sm text-ink/75">
            <span className="font-mono text-[11px] text-brown-red">fig 1</span> hungry chippos, our 8-bit sar adc for the ieee sscs chipathon · every box is a student-designed block
          </figcaption>
        )}
      </figure>

      <AnimatePresence>{open !== null && <LayerView layers={layers} index={open} plate={plate} onClose={closeView} onStep={step} />}</AnimatePresence>
    </div>
  );
}
