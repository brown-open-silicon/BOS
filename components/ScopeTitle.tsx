"use client";

import { useEffect, useRef } from "react";

/*
 * the headline written by an oscilloscope in x-y mode: each channel's beam traces its words
 * stroke by stroke (like the classic "hello world" on a scope), leaving phosphor that fades.
 * three channels, one per line. the letters are a tiny single-stroke vector font defined below.
 */

const W = 560;
const H = 330;

/* ---------- single-stroke font: x right, y up, baseline 0, x-height 1 ---------- */

type Pt = [number, number];
type Glyph = { adv: number; strokes: Pt[][] };

function arc(cx: number, cy: number, rx: number, ry: number, a0: number, a1: number, n = 28): Pt[] {
  const out: Pt[] = [];
  for (let i = 0; i <= n; i++) {
    const a = ((a0 + ((a1 - a0) * i) / n) * Math.PI) / 180;
    out.push([cx + rx * Math.cos(a), cy + ry * Math.sin(a)]);
  }
  return out;
}

// catmull-rom through control points, for the s
function smooth(ps: Pt[], per = 8): Pt[] {
  const out: Pt[] = [];
  for (let i = 0; i < ps.length - 1; i++) {
    const p0 = ps[Math.max(0, i - 1)];
    const p1 = ps[i];
    const p2 = ps[i + 1];
    const p3 = ps[Math.min(ps.length - 1, i + 2)];
    for (let k = 0; k < per; k++) {
      const t = k / per;
      const t2 = t * t;
      const t3 = t2 * t;
      const f = (a: number, b: number, c: number, d: number) => 0.5 * (2 * b + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t2 + (-a + 3 * b - 3 * c + d) * t3);
      out.push([f(p0[0], p1[0], p2[0], p3[0]), f(p0[1], p1[1], p2[1], p3[1])]);
    }
  }
  out.push(ps[ps.length - 1]);
  return out;
}

const arch: Pt[] = arc(0.37, 0.6, 0.37, 0.4, 180, 0);

const FONT: Record<string, Glyph> = {
  " ": { adv: 0.45, strokes: [] },
  o: { adv: 0.95, strokes: [arc(0.4, 0.5, 0.4, 0.5, 90, 450, 36)] },
  c: { adv: 0.9, strokes: [arc(0.42, 0.5, 0.42, 0.5, 40, 320)] },
  e: { adv: 0.95, strokes: [[[0.02, 0.5], [0.82, 0.5], ...arc(0.42, 0.5, 0.4, 0.5, 0, 315, 30)]] },
  s: { adv: 0.85, strokes: [smooth([[0.72, 0.86], [0.42, 1.0], [0.1, 0.88], [0.1, 0.66], [0.38, 0.53], [0.66, 0.44], [0.74, 0.2], [0.46, 0.0], [0.14, 0.04], [0.02, 0.18]])] },
  d: { adv: 1.0, strokes: [arc(0.4, 0.5, 0.4, 0.5, 0, 360, 36), [[0.8, 1.6], [0.8, 0]]] },
  g: { adv: 1.0, strokes: [arc(0.4, 0.55, 0.4, 0.45, 0, 360, 36), [[0.8, 1], [0.8, -0.2], ...arc(0.43, -0.2, 0.37, 0.36, 0, -165, 18)]] },
  i: { adv: 0.42, strokes: [[[0.12, 0], [0.12, 1]], [[0.12, 1.32], [0.12, 1.45]]] },
  n: { adv: 0.95, strokes: [[[0, 0], [0, 1]], [[0, 0], ...arch, [0.74, 0]]] },
  h: { adv: 0.95, strokes: [[[0, 0], [0, 1.6]], [[0, 0], ...arch, [0.74, 0]]] },
  r: { adv: 0.72, strokes: [[[0, 0], [0, 1]], arc(0.45, 0.55, 0.45, 0.42, 180, 55, 16)] },
  u: { adv: 0.95, strokes: [[[0, 1], [0, 0.38], ...arc(0.37, 0.38, 0.37, 0.38, 180, 360, 18), [0.74, 1]], [[0.74, 1], [0.74, 0]]] },
  p: { adv: 1.0, strokes: [[[0, 1], [0, -0.6]], arc(0.42, 0.5, 0.42, 0.5, 180, 540, 36)] },
  w: { adv: 1.1, strokes: [[[0, 1], [0.22, 0], [0.45, 0.78], [0.68, 0], [0.9, 1]]] },
};

/* ---------- channels ---------- */

type Channel = { text: string; color: string; label: string; x: number; base: number; size: number; delay: number };

const CHANNELS: Channel[] = [
  { text: "we design", color: "#FFD84D", label: "CH1", x: 30, base: 102, size: 43, delay: 0 },
  { text: "open source", color: "#5FE3FF", label: "CH2", x: 30, base: 192, size: 43, delay: 0.7 },
  { text: "chips", color: "#FF6BD6", label: "CH3", x: 30, base: 280, size: 43, delay: 1.4 },
];

type Sample = { x: number; y: number; jump: boolean; lit: number };

/** the beam's whole path for one channel, resampled every ~1.5 px; jumps between strokes are flagged */
function beamPath(ch: Channel): Sample[] {
  const strokes: Pt[][] = [];
  let pen = 0;
  for (const chr of ch.text) {
    const g = FONT[chr] ?? FONT[" "];
    for (const s of g.strokes) strokes.push(s.map(([x, y]) => [ch.x + (pen + x) * ch.size, ch.base - y * ch.size] as Pt));
    pen += g.adv + 0.14;
  }
  const out: Sample[] = [];
  const add = (a: Pt, b: Pt, jump: boolean) => {
    const n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / (jump ? 6 : 1.5)));
    for (let k = 1; k <= n; k++) out.push({ x: a[0] + ((b[0] - a[0]) * k) / n, y: a[1] + ((b[1] - a[1]) * k) / n, jump, lit: -1e9 });
  };
  let last: Pt | null = null;
  for (const s of strokes) {
    if (last) add(last, s[0], true);
    else out.push({ x: s[0][0], y: s[0][1], jump: false, lit: -1e9 });
    for (let i = 1; i < s.length; i++) add(s[i - 1], s[i], false);
    last = s[s.length - 1];
  }
  // fly back to the start, blanked, so the next pass begins clean
  add(last!, strokes[0][0], true);
  return out;
}

const SPEED = 950; // samples per second while drawing (~1400 px/s)
const TAU = 1.7; // phosphor decay, seconds
const FLOOR = 0.24; // once written, a stroke never fades below this, so the words stay readable

export default function ScopeTitle() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const cvRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const wrap = wrapRef.current;
    const cv = cvRef.current;
    const ctx = cv?.getContext("2d");
    if (!wrap || !cv || !ctx) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const paths = CHANNELS.map(beamPath);
    const heads = CHANNELS.map(() => 0);
    let scale = 1;
    let raf = 0;
    let t0 = performance.now();
    let last = t0;
    let visible = true;

    const resize = () => {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const cw = wrap.clientWidth;
      const chh = (cw * H) / W;
      cv.width = cw * dpr;
      cv.height = chh * dpr;
      scale = (cw / W) * dpr;
    };

    const draw = (now: number) => {
      ctx.setTransform(scale, 0, 0, scale, 0, 0);
      ctx.clearRect(0, 0, W, H);
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      const sec = now / 1000;
      paths.forEach((path, c) => {
        const color = CHANNELS[c].color;
        // bucket the segments by brightness so each frame is a handful of strokes, not thousands
        const buckets: Path2D[] = Array.from({ length: 8 }, () => new Path2D());
        const retrace = new Path2D();
        for (let i = 1; i < path.length; i++) {
          const p = path[i];
          const age = sec - p.lit;
          if (p.lit < -1e8) continue;
          const q = path[i - 1];
          if (p.jump) {
            if (age < 0.12) {
              retrace.moveTo(q.x, q.y);
              retrace.lineTo(p.x, p.y);
            }
            continue;
          }
          const a = reduced ? 1 : Math.max(FLOOR, Math.exp(-age / TAU));
          const b = Math.min(7, Math.floor(a * 8));
          buckets[b].moveTo(q.x, q.y);
          buckets[b].lineTo(p.x, p.y);
        }
        ctx.strokeStyle = color;
        buckets.forEach((pth, b) => {
          const a = (b + 0.5) / 8;
          ctx.globalAlpha = a * 0.22;
          ctx.lineWidth = 6;
          ctx.stroke(pth);
          ctx.globalAlpha = a;
          ctx.lineWidth = 1.7;
          ctx.stroke(pth);
        });
        ctx.globalAlpha = 0.18;
        ctx.lineWidth = 0.8;
        ctx.stroke(retrace);
        // the beam itself
        if (!reduced) {
          const hpt = path[((Math.floor(heads[c]) % path.length) + path.length) % path.length];
          if (hpt && !hpt.jump) {
            const g = ctx.createRadialGradient(hpt.x, hpt.y, 0, hpt.x, hpt.y, 9);
            g.addColorStop(0, "rgba(255,255,255,0.95)");
            g.addColorStop(0.3, color);
            g.addColorStop(1, "rgba(0,0,0,0)");
            ctx.globalAlpha = 1;
            ctx.fillStyle = g;
            ctx.fillRect(hpt.x - 9, hpt.y - 9, 18, 18);
          }
        }
      });
      ctx.globalAlpha = 1;
    };

    // a frame's timestamp can be a little earlier than performance.now() at setup (it is when you
    // navigate back to the page), so time steps are clamped at zero and indices always wrap positive
    const mod = (i: number, n: number) => ((Math.floor(i) % n) + n) % n;

    const tick = (now: number) => {
      const dt = Math.max(0, Math.min(0.05, (now - last) / 1000));
      last = now;
      const sec = now / 1000;
      const since = (now - t0) / 1000;
      paths.forEach((path, c) => {
        if (since < CHANNELS[c].delay) return;
        const from = heads[c];
        // blanked jumps go faster, like a real beam's flyback
        const here = path[mod(from, path.length)];
        const to = from + SPEED * dt * (here?.jump ? 4 : 1);
        for (let i = Math.floor(from); i < Math.floor(to); i++) path[mod(i, path.length)].lit = sec;
        heads[c] = mod(to, path.length) + (to - Math.floor(to));
      });
      draw(now);
      if (visible) raf = requestAnimationFrame(tick);
    };

    resize();
    const ro = new ResizeObserver(() => {
      resize();
      draw(performance.now());
    });
    ro.observe(wrap);
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      cancelAnimationFrame(raf);
      if (visible && !reduced) {
        last = performance.now();
        raf = requestAnimationFrame(tick);
      }
    });
    io.observe(wrap);

    if (reduced) {
      paths.forEach((p) => p.forEach((s) => (s.lit = 0)));
      draw(performance.now());
    }
    t0 = performance.now();

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
    };
  }, []);

  return (
    <div className="mb-6">
      <h1 className="sr-only">we design open source chips</h1>
      <div ref={wrapRef} className="relative overflow-hidden rounded-[10px] border-[6px] border-[#2A1E17] bg-[#070b0a] normal-case shadow-[inset_0_0_40px_rgba(0,0,0,0.9)]" aria-hidden="true">
        {/* graticule and readouts */}
        <svg viewBox={`0 0 ${W} ${H}`} className="block w-full">
          <defs>
            <radialGradient id="scope-bloom" cx="50%" cy="45%" r="70%">
              <stop offset="0%" stopColor="#10251c" stopOpacity="0.7" />
              <stop offset="100%" stopColor="#070b0a" stopOpacity="0" />
            </radialGradient>
          </defs>
          <rect width={W} height={H} fill="url(#scope-bloom)" />
          <g stroke="#3d6b55" strokeOpacity="0.4" strokeWidth="1">
            {Array.from({ length: 11 }, (_, i) => (
              <line key={`v${i}`} x1={(i * W) / 10} y1="0" x2={(i * W) / 10} y2={H} strokeDasharray={i === 5 ? undefined : "2 4"} />
            ))}
            {Array.from({ length: 9 }, (_, i) => (
              <line key={`h${i}`} x1="0" y1={(i * H) / 8} x2={W} y2={(i * H) / 8} strokeDasharray={i === 4 ? undefined : "2 4"} />
            ))}
            {Array.from({ length: 50 }, (_, i) => (
              <line key={`t${i}`} x1={(i * W) / 50} y1={H / 2 - 3} x2={(i * W) / 50} y2={H / 2 + 3} />
            ))}
            {Array.from({ length: 40 }, (_, i) => (
              <line key={`u${i}`} x1={W / 2 - 3} y1={(i * H) / 40} x2={W / 2 + 3} y2={(i * H) / 40} />
            ))}
          </g>
          <g fontFamily="var(--font-mono), monospace" fontSize="11">
            {CHANNELS.map((c, i) => (
              <text key={c.label} x={10 + i * 78} y="18" fill={c.color}>
                {c.label} X-Y
              </text>
            ))}
            <text x={W - 10} y="18" fill="#a9c9b8" textAnchor="end">MODE XY · 1.00V/div</text>
            <text x={W - 10} y={H - 8} fill="#7CFF8A" textAnchor="end" className="scope-blink">● RUN</text>
          </g>
        </svg>
        <canvas ref={cvRef} className="absolute inset-0 h-full w-full" />
        {/* scanlines and glass */}
        <div className="pointer-events-none absolute inset-0 bg-[repeating-linear-gradient(0deg,rgba(0,0,0,0.16)_0_1px,transparent_1px_3px)]" />
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(120%_90%_at_30%_10%,rgba(255,255,255,0.06),transparent_55%)]" />
      </div>
    </div>
  );
}
