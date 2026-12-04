// color schemes for the adc layer figure. each layer is a white mask tinted with its color,
// so a theme is only colors: ten layer colors, bottom (nwell) to top (metal 5), and the plate behind them.

export type LayerThemeKey = "classic" | "brown" | "blueprint" | "mono" | "neon";

export type LayerTheme = {
  key: LayerThemeKey;
  note: string;
  colors: string[];
  /** plate color behind the layers, in light and dark mode */
  plate: { light: string; dark: string };
};

export const LAYER_THEMES: LayerTheme[] = [
  {
    key: "classic",
    note: "klayout-style colors, one hue per layer",
    colors: ["#788C3C", "#3CAA50", "#DC3232", "#28282A", "#286EE6", "#C878E6", "#1EB4BE", "#E69628", "#E6C828", "#9696A0"],
    plate: { light: "#fbf9f5", dark: "#16181c" },
  },
  {
    key: "brown",
    note: "brown's own palette: red, gold, bear brown, slate",
    colors: ["#B9B19F", "#8A9A5B", "#C00404", "#2A1E17", "#4E3629", "#9C6B4E", "#C9A27E", "#FFC72C", "#E3A21A", "#98A4AE"],
    plate: { light: "#fbf9f5", dark: "#1b1512" },
  },
  {
    key: "blueprint",
    note: "light lines on navy, like a printed plan",
    colors: ["#3a6ea5", "#4f8cc9", "#ff6b6b", "#cfe8ff", "#7fc8ff", "#a8dcff", "#5ad1e6", "#ffd166", "#e6f4ff", "#ffffff"],
    plate: { light: "#0f2a4a", dark: "#0b1f38" },
  },
  {
    key: "mono",
    note: "ink on paper; only the gates in red",
    colors: ["#c9bfb3", "#a89a8b", "#C00404", "#2A1E17", "#5b4a3f", "#7a685b", "#968677", "#b3a597", "#4E3629", "#2A1E17"],
    plate: { light: "#f7f3ec", dark: "#e9e2d6" },
  },
  {
    key: "neon",
    note: "vivid colors on black",
    colors: ["#7dff6b", "#2bff88", "#ff3d6e", "#ffffff", "#3da9ff", "#c86bff", "#00f0ff", "#ffb020", "#ffe14d", "#b8b8c8"],
    plate: { light: "#0b0d10", dark: "#0b0d10" },
  },
];

export const layerTheme = (k: LayerThemeKey) => LAYER_THEMES.find((t) => t.key === k) ?? LAYER_THEMES[0];
