// color schemes for the adc layer figure. each layer is a white mask tinted with its color,
// so a theme is only colors: ten layer colors, bottom (nwell) to top (metal 5), and the plate behind them.

export type LayerThemeKey = "classic";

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
];

export const layerTheme = (k: LayerThemeKey) => LAYER_THEMES.find((t) => t.key === k) ?? LAYER_THEMES[0];
