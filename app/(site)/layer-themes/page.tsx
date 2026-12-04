import type { Metadata } from "next";
import LayerExplorer from "@/components/LayerExplorer";
import { LAYER_THEMES } from "@/components/layer-themes";

// not linked from the site: a side-by-side to pick fig 1's colors
export const metadata: Metadata = {
  title: "layer themes | brown open silicon",
  robots: { index: false, follow: false },
};

export default function LayerThemes() {
  return (
    <div className="mx-auto max-w-6xl px-4 pb-16 pt-24 sm:px-6 lg:px-8">
      <h1 className="mb-2 text-4xl">layer themes</h1>
      <p className="mb-10 text-ink/70">five color schemes for the adc figure · hover one to open it, click a layer · try dark mode too</p>
      <div className="grid grid-cols-1 gap-x-16 gap-y-14 md:grid-cols-2">
        {LAYER_THEMES.map((t) => (
          <section key={t.key}>
            <h2 className="text-2xl">{t.key}</h2>
            <p className="mb-6 font-mono text-[11px] text-ink/60">{t.note}</p>
            <LayerExplorer theme={t.key} demo={false} caption={false} />
          </section>
        ))}
      </div>
    </div>
  );
}
