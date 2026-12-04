// small die-like blocks drifting up behind a hero. positions are fixed so server and client agree.
const COLORS = ["#C00404", "#4E3629", "#98A4AE", "#FFC72C", "#2A1E17"];

const BLOCKS = Array.from({ length: 26 }, (_, i) => {
  const r = (n: number) => ((i * 9301 + n * 49297) % 233280) / 233280;
  return {
    left: `${Math.round(r(1) * 96)}%`,
    size: 8 + Math.round(r(2) * 22),
    color: COLORS[i % COLORS.length],
    o: 0.12 + r(3) * 0.28,
    d: 7 + r(4) * 9,
    delay: -r(5) * 14,
    rise: 180 + Math.round(r(6) * 160),
  };
});

export default function RisingBlocks() {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      {BLOCKS.map((b, i) => (
        <span
          key={i}
          className="bos-rise absolute bottom-0"
          style={
            {
              left: b.left,
              width: b.size,
              height: b.size,
              background: b.color,
              "--o": b.o,
              "--d": `${b.d}s`,
              "--delay": `${b.delay}s`,
              "--rise": `${b.rise}px`,
              opacity: 0,
            } as React.CSSProperties
          }
        />
      ))}
    </div>
  );
}
