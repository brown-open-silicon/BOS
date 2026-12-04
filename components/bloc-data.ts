export type PillarKey = "build" | "learn" | "open" | "connect";

export type Pillar = {
  key: PillarKey;
  letter: string;
  /** matches the face color on /BLOC.glb */
  color: string;
  focus: string[];
  impact: string;
};

export const PILLARS: Pillar[] = [
  {
    key: "build",
    letter: "b",
    color: "#C00404",
    focus: ["tapeout design", "reproducible vlsi workflows"],
    impact: "practical chip design and manufacturing-ready solutions",
  },
  {
    key: "learn",
    letter: "l",
    color: "#2766EB",
    focus: ["vlsi and chip design", "project management skills"],
    impact: "master both technical and collaborative skills",
  },
  {
    key: "open",
    letter: "o",
    color: "#17A64C",
    focus: ["open source tools for chip design", "open to all students"],
    impact: "democratizing chip design through open-source innovation",
  },
  {
    key: "connect",
    letter: "c",
    color: "#9638EB",
    focus: ["industry leaders", "leading researchers"],
    impact: "build relationships with pioneers in the field",
  },
];

export const pillarByKey = Object.fromEntries(PILLARS.map((p) => [p.key, p])) as Record<PillarKey, Pillar>;
