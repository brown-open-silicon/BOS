import type { Metadata } from "next";
import ProjectWafer, { type WaferVariant } from "@/components/ProjectWafer";

// not linked from the site: a side-by-side to pick the home page's wafer
export const metadata: Metadata = {
  title: "wafer designs | brown open silicon",
  robots: { index: false, follow: false },
};

const VARIANTS: { key: WaferVariant; note: string }[] = [
  { key: "realistic", note: "polished silicon, tilted and drifting, with the thin-film shimmer" },
  { key: "abstract", note: "flat: dots for dies, rings for the wafer" },
  { key: "blocky", note: "isometric blocks; the selected die rises" },
  { key: "pixelated", note: "a 64-pixel wafer scaled up; the selected die blinks" },
];

export default function WaferDesigns() {
  return (
    <div className="mx-auto max-w-6xl px-4 pb-16 pt-24 sm:px-6 lg:px-8">
      <h1 className="mb-2 text-4xl">wafer designs</h1>
      <p className="mb-10 text-ink/70">four takes on the home page wafer · hover or click a project under each one</p>
      <div className="grid grid-cols-1 gap-12 lg:grid-cols-2">
        {VARIANTS.map((v) => (
          <section key={v.key} className="border border-ink bg-white p-4">
            <h2 className="text-2xl">{v.key}</h2>
            <p className="mb-2 font-mono text-[11px] text-ink/60">{v.note}</p>
            <ProjectWafer variant={v.key} compact />
          </section>
        ))}
      </div>
    </div>
  );
}
