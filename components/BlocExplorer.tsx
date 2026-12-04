"use client";

import { useCallback, useEffect, useState } from "react";
import dynamic from "next/dynamic";
import Popup from "./Popup";
import { LogoLoader } from "./LogoLoader";
import type { CubeHit } from "./BlocCube";
import { PILLARS, pillarByKey, type PillarKey } from "./bloc-data";

const BlocCube = dynamic(() => import("./BlocCube"), { ssr: false });
const BROWN_ENGINEERING = "https://engineering.brown.edu";

function LetterTile({ letter, color, size = 40 }: { letter: string; color: string; size?: number }) {
  return (
    <span
      className="flex flex-shrink-0 items-center justify-center tracking-tight font-semibold text-white"
      style={{ width: size, height: size, background: color, fontSize: size * 0.55 }}
      aria-hidden="true"
    >
      {letter}
    </span>
  );
}

export default function BlocExplorer() {
  const [selected, setSelected] = useState<PillarKey | null>(null);
  const [hovered, setHovered] = useState<CubeHit | null>(null);
  const [cubeReady, setCubeReady] = useState(false);
  const onCubeLoaded = useCallback(() => setCubeReady(true), []);
  const onCubeSelect = useCallback((k: CubeHit) => {
    if (k === "bear") window.open(BROWN_ENGINEERING, "_blank", "noopener,noreferrer");
    else setSelected(k);
  }, []);
  // where the cube goes: beside the overview on wide screens, under the intro on phones (null until known)
  const [desktop, setDesktop] = useState<boolean | null>(null);

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 768px)");
    const update = () => setDesktop(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  const pillar = selected ? pillarByKey[selected] : null;

  const cube = (
    <div className="relative h-[300px] border border-ink bg-card sm:h-[380px] md:h-[460px] lg:h-[520px]">
      {!cubeReady && <LogoLoader size={72} />}
      <div className={`h-full w-full transition-opacity duration-500 ${cubeReady ? "opacity-100" : "opacity-0"}`}>
        <BlocCube hovered={hovered} onHover={setHovered} onSelect={onCubeSelect} onLoaded={onCubeLoaded} paused={!!selected} />
      </div>
      <p className="pointer-events-none absolute bottom-2 left-3 font-mono text-[11px] text-ink/50">
        {hovered === "bear" ? "click: brown engineering ↗" : hovered ? `click: ${hovered}` : desktop ? "drag to spin · click a face · the bear is underneath" : "drag to spin · tap a face"}
      </p>
    </div>
  );

  return (
    <section className="mx-auto max-w-6xl px-4 pb-12 pt-8 sm:px-6 lg:px-8">
      <div className="grid grid-cols-1 items-center gap-6 md:grid-cols-[1fr_1.1fr]">
        <div>
          <h1 className="mb-2 text-4xl leading-none md:text-6xl">
            the <span className="text-brown-red">bloc</span> framework
          </h1>
          <p className="mb-4 text-lg text-ink/70 md:mb-6">
            our guiding principles: build, learn, open, connect
            <span className="hidden md:inline"> · drag the cube to spin it, click a face to open it</span>
          </p>

          {/* phones: the cube sits between the intro and the four modules */}
          {desktop === false && <div className="mb-4">{cube}</div>}

          {/* the framework overview, one row per pillar; on desktop each row also opens its face */}
          <ul className="hidden border-t border-ink md:block">
            {PILLARS.map((p) => (
              <li key={p.key}>
                <button
                  type="button"
                  onClick={() => setSelected(p.key)}
                  onMouseEnter={() => setHovered(p.key)}
                  onMouseLeave={() => setHovered(null)}
                  className={`grid w-full grid-cols-[40px_1fr] items-center gap-4 border-b border-ink py-3 text-left transition-colors ${
                    hovered === p.key ? "bg-card" : ""
                  }`}
                >
                  <LetterTile letter={p.letter} color={p.color} />
                  <span>
                    <span className="tracking-tight text-xl font-semibold">{p.key}</span>
                    <span className="ml-3 font-mono text-[11px] text-ink/60">{p.focus.join(" · ")}</span>
                    <span className="block text-sm text-ink/70">{p.impact}</span>
                  </span>
                </button>
              </li>
            ))}
          </ul>

          {/* phones: the four modules, compact */}
          <ul className="grid grid-cols-2 gap-2 md:hidden">
            {PILLARS.map((p) => (
              <li key={p.key} className="border border-ink/15 bg-card p-3">
                <div className="mb-1.5 flex items-center gap-2">
                  <LetterTile letter={p.letter} color={p.color} size={26} />
                  <h2 className="tracking-tight text-lg font-semibold leading-none">{p.key}</h2>
                </div>
                <p className="mb-1 text-xs leading-snug text-ink/70">{p.impact}</p>
                <ul className="font-mono text-[10px] leading-snug text-ink/60">
                  {p.focus.map((f) => (
                    <li key={f}>· {f}</li>
                  ))}
                </ul>
              </li>
            ))}
          </ul>
        </div>

        {desktop && cube}
      </div>

      <Popup
        open={!!pillar}
        onClose={() => setSelected(null)}
        kicker={pillar ? `${pillar.letter} · bloc` : undefined}
        title={pillar?.key ?? ""}
        accent={pillar?.color}
      >
        {pillar && (
          <>
            <p className="mb-4 text-lg leading-relaxed text-ink/80">{pillar.impact}</p>
            <p className="mb-1 font-mono text-xs text-ink/50">focus areas</p>
            <ul className="space-y-1">
              {pillar.focus.map((f) => (
                <li key={f} className="flex items-center gap-2">
                  <span className="h-1.5 w-1.5" style={{ background: pillar.color }} />
                  {f}
                </li>
              ))}
            </ul>
          </>
        )}
      </Popup>
    </section>
  );
}
