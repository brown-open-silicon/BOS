"use client";

/*
 * the headline as an oscilloscope reading: the words are traced by the beam on a phosphor screen,
 * over a live sar-adc conversion (ch2 homes in on the input one bit per clock, ch1 is the clock).
 */

const W = 560;
const H = 330;
const CH1 = "#7CFF8A"; // phosphor green
const CH2 = "#FFD84D"; // channel 2 yellow

// one sar conversion: the dac steps toward vin, halving each time, then holds
function sarPath(x0: number, width: number, top: number, bottom: number, vin: number) {
  const steps = 8;
  const dx = width / (steps + 2);
  let lo = 0;
  let hi = 1;
  let x = x0;
  const y = (v: number) => bottom - v * (bottom - top);
  let d = `M ${x} ${y(0)}`;
  for (let i = 0; i < steps; i++) {
    const guess = (lo + hi) / 2;
    d += ` L ${x} ${y(guess)} L ${x + dx} ${y(guess)}`;
    if (guess > vin) hi = guess;
    else lo = guess;
    x += dx;
  }
  d += ` L ${x} ${y((lo + hi) / 2)} L ${x0 + width} ${y((lo + hi) / 2)}`;
  return d;
}

function clockPath(x0: number, width: number, top: number, bottom: number, periods: number) {
  const p = width / periods;
  let d = `M ${x0} ${bottom}`;
  for (let i = 0; i < periods; i++) {
    const x = x0 + i * p;
    d += ` L ${x} ${top} L ${x + p / 2} ${top} L ${x + p / 2} ${bottom} L ${x + p} ${bottom}`;
  }
  return d;
}

// two screens' worth, so the trace can scroll and loop seamlessly
const SAR = [0.68, 0.31, 0.82, 0.47].map((v, i) => sarPath(i * (W / 2), W / 2, 248, 292, v)).join(" ") + " " +
  [0.68, 0.31, 0.82, 0.47].map((v, i) => sarPath(W * 2 + i * (W / 2), W / 2, 248, 292, v)).join(" ");
const CLK = clockPath(0, W * 4, 300, 312, 80);

const LINES = [
  { text: "we design", y: 88, color: CH1, delay: 0.2 },
  { text: "open source", y: 154, color: CH2, delay: 1.0, italic: true },
  { text: "chips", y: 220, color: CH1, delay: 1.9 },
];

export default function ScopeTitle() {
  return (
    <div className="mb-6">
      <h1 className="sr-only">we design open source chips</h1>
      <div className="relative overflow-hidden rounded-[10px] normal-case border-[6px] border-ink bg-[#06110a] shadow-[inset_0_0_40px_rgba(0,0,0,0.9)]" aria-hidden="true">
        <svg viewBox={`0 0 ${W} ${H}`} className="block w-full" style={{ fontFamily: "var(--font-serif), Georgia, serif" }}>
          <defs>
            <filter id="scope-glow" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="2.2" result="b" />
              <feMerge>
                <feMergeNode in="b" />
                <feMergeNode in="b" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
            <radialGradient id="scope-bloom" cx="50%" cy="45%" r="70%">
              <stop offset="0%" stopColor="#0f3a1c" stopOpacity="0.55" />
              <stop offset="100%" stopColor="#06110a" stopOpacity="0" />
            </radialGradient>
          </defs>

          <rect width={W} height={H} fill="url(#scope-bloom)" />

          {/* graticule: 10 × 8 divisions with minor ticks on the center axes */}
          <g stroke="#2f6b3f" strokeOpacity="0.45" strokeWidth="1">
            {Array.from({ length: 11 }, (_, i) => (
              <line key={`v${i}`} x1={(i * W) / 10} y1="0" x2={(i * W) / 10} y2={H} strokeDasharray={i === 5 ? undefined : "2 4"} />
            ))}
            {Array.from({ length: 9 }, (_, i) => (
              <line key={`h${i}`} x1="0" y1={(i * H) / 8} x2={W} y2={(i * H) / 8} strokeDasharray={i === 4 ? undefined : "2 4"} />
            ))}
            {Array.from({ length: 50 }, (_, i) => (
              <line key={`t${i}`} x1={(i * W) / 50} y1={H / 2 - 3} x2={(i * W) / 50} y2={H / 2 + 3} />
            ))}
          </g>

          {/* ch2: sar conversions; ch1: the clock. both scroll left */}
          <g filter="url(#scope-glow)" fill="none" strokeLinejoin="round">
            <path className="scope-scroll" d={SAR} stroke={CH2} strokeOpacity="0.55" strokeWidth="1.4" />
            <path className="scope-scroll" d={CLK} stroke={CH1} strokeOpacity="0.5" strokeWidth="1.2" />
          </g>

          {/* the words, traced by the beam then lit */}
          <g filter="url(#scope-glow)" fontSize="64" fontWeight="600">
            {LINES.map((l) => (
              <text
                key={l.text}
                x="22"
                y={l.y}
                className="scope-trace"
                fill={l.color}
                stroke={l.color}
                strokeWidth="1.1"
                fontStyle={l.italic ? "italic" : undefined}
                style={{ animationDelay: `${l.delay}s` }}
              >
                {l.text}
              </text>
            ))}
          </g>

          {/* readouts */}
          <g fontFamily="var(--font-mono), monospace" fontSize="11">
            <text x="10" y="18" fill={CH1}>CH1 2.00V</text>
            <text x="92" y="18" fill={CH2}>CH2 500mV</text>
            <text x="186" y="18" fill="#9fd3ae">M 10.0µs</text>
            <text x={W - 10} y="18" fill="#9fd3ae" textAnchor="end">TRIG ↑ 1.20V</text>
            <text x={W - 10} y={H - 8} fill={CH1} textAnchor="end" className="scope-blink">● RUN</text>
            <text x="10" y={H - 8} fill="#9fd3ae">sar adc · 8 bit · 833 kS/s</text>
          </g>
        </svg>
        {/* scanlines and glass */}
        <div className="pointer-events-none absolute inset-0 bg-[repeating-linear-gradient(0deg,rgba(0,0,0,0.18)_0_1px,transparent_1px_3px)]" />
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(120%_90%_at_30%_10%,rgba(255,255,255,0.07),transparent_55%)]" />
      </div>
    </div>
  );
}
