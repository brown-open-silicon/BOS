"use client";

import { useEffect, useRef } from "react";

/*
 * a wafer too big for the band it sits in, so only its middle shows, with the edge curving away at the sides.
 * dies light up at random, and the cursor lights the ones it passes, in colors of the rainbow.
 */

const DIE = 30; // px, die pitch
const GAP = 3;
const FADE_MS = 1600;

type Lit = { hue: number; at: number };

export default function WaferHero({ children }: { children: React.ReactNode }) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const wrap = wrapRef.current;
    const cv = canvasRef.current;
    const ctx = cv?.getContext("2d");
    if (!wrap || !cv || !ctx) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const lit = new Map<string, Lit>();
    let w = 0;
    let h = 0;
    let dpr = 1;
    let R = 0;
    let cols = 0;
    let rows = 0;
    let ox = 0;
    let oy = 0;
    const mouse = { x: -9999, y: -9999, in: false };
    let raf = 0;
    let visible = true;
    let lastRandom = 0;

    const resize = () => {
      dpr = Math.min(2, window.devicePixelRatio || 1);
      w = wrap.clientWidth;
      h = wrap.clientHeight;
      cv.width = w * dpr;
      cv.height = h * dpr;
      cv.style.width = `${w}px`;
      cv.style.height = `${h}px`;
      // big enough that the top and bottom are cut; the sides curve away on wide screens
      R = Math.max(h * 1.6, Math.min(w * 0.46, 640));
      cols = Math.ceil((2 * R) / DIE);
      rows = cols;
      ox = w / 2 - (cols * DIE) / 2;
      oy = h / 2 - (rows * DIE) / 2;
    };

    const inside = (c: number, r: number) => {
      const x0 = ox + c * DIE - w / 2;
      const y0 = oy + r * DIE - h / 2;
      return [
        [x0, y0],
        [x0 + DIE, y0],
        [x0, y0 + DIE],
        [x0 + DIE, y0 + DIE],
      ].every(([x, y]) => Math.hypot(x, y) < R - 6);
    };

    const light = (c: number, r: number, now: number) => {
      if (c < 0 || r < 0 || c >= cols || r >= rows || !inside(c, r)) return;
      lit.set(`${c},${r}`, { hue: Math.floor(Math.random() * 360), at: now });
    };

    const draw = (now: number) => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);

      // the wafer: polished silicon with a soft highlight
      const g = ctx.createRadialGradient(w * 0.35, -h * 0.4, 20, w / 2, h / 2, R);
      g.addColorStop(0, "#f4f5f7");
      g.addColorStop(0.55, "#d7dbe1");
      g.addColorStop(1, "#b9bfc8");
      ctx.beginPath();
      ctx.arc(w / 2, h / 2, R, 0, Math.PI * 2);
      ctx.fillStyle = g;
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = "rgba(42,30,23,0.25)";
      ctx.stroke();

      // dies
      const r0 = Math.max(0, Math.floor(-oy / DIE));
      const r1 = Math.min(rows, Math.ceil((h - oy) / DIE));
      for (let r = r0; r < r1; r++) {
        for (let c = 0; c < cols; c++) {
          if (!inside(c, r)) continue;
          const x = ox + c * DIE + GAP / 2;
          const y = oy + r * DIE + GAP / 2;
          const s = DIE - GAP;
          const L = lit.get(`${c},${r}`);
          const age = L ? (now - L.at) / FADE_MS : 1;
          ctx.fillStyle = "rgba(160,168,180,0.35)";
          ctx.fillRect(x, y, s, s);
          if (L && age < 1) {
            ctx.fillStyle = `hsla(${L.hue}, 85%, 58%, ${0.85 * (1 - age)})`;
            ctx.fillRect(x, y, s, s);
          } else if (L) lit.delete(`${c},${r}`);
        }
      }

      // the cursor's light
      if (mouse.in) {
        const spot = ctx.createRadialGradient(mouse.x, mouse.y, 0, mouse.x, mouse.y, 160);
        spot.addColorStop(0, "rgba(255,255,255,0.45)");
        spot.addColorStop(1, "rgba(255,255,255,0)");
        ctx.fillStyle = spot;
        ctx.fillRect(0, 0, w, h);
      }
    };

    const tick = (now: number) => {
      if (now - lastRandom > 260) {
        lastRandom = now;
        // one here, one there
        light(Math.floor(Math.random() * cols), Math.floor(Math.random() * rows), now);
      }
      draw(now);
      if (visible) raf = requestAnimationFrame(tick);
    };

    const onMove = (e: PointerEvent) => {
      const b = cv.getBoundingClientRect();
      mouse.x = e.clientX - b.left;
      mouse.y = e.clientY - b.top;
      mouse.in = true;
      const c = Math.floor((mouse.x - ox) / DIE);
      const r = Math.floor((mouse.y - oy) / DIE);
      const now = performance.now();
      if (!lit.has(`${c},${r}`) || now - lit.get(`${c},${r}`)!.at > 250) light(c, r, now);
      if (reduced) draw(now);
    };
    const onLeave = () => {
      mouse.in = false;
      if (reduced) draw(performance.now());
    };

    resize();
    const ro = new ResizeObserver(() => {
      resize();
      draw(performance.now());
    });
    ro.observe(wrap);
    wrap.addEventListener("pointermove", onMove);
    wrap.addEventListener("pointerleave", onLeave);

    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      cancelAnimationFrame(raf);
      if (visible && !reduced) raf = requestAnimationFrame(tick);
    });
    io.observe(wrap);
    if (reduced) draw(performance.now());

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      wrap.removeEventListener("pointermove", onMove);
      wrap.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return (
    <section ref={wrapRef} className="relative h-56 overflow-hidden border-b border-ink bg-paper md:h-64">
      <canvas ref={canvasRef} className="absolute inset-0" aria-hidden="true" />
      <div className="pointer-events-none relative flex h-full items-center justify-center">{children}</div>
    </section>
  );
}
