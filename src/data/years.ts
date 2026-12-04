/**
 * year-scoped club data.
 *
 * everything that changes from one academic year to the next lives here: the
 * roster and the meeting slides. pages read from this file instead of holding
 * their own copies, so archiving a year is a matter of adding an entry rather
 * than duplicating pages.
 *
 * to roll over to a new year:
 *   1. add a new AcademicYear at the TOP of `academicYears`
 *   2. point CURRENT_YEAR at its slug
 * the previous year stays reachable at /team/<slug> automatically.
 */

export type MemberGroup = "faculty" | "founding" | "officer";

export type Member = {
  name: string;
  /** short label shown under the name, e.g. "president" */
  role: string;
  /** class year or position, e.g. "3rd year undergraduate" */
  title?: string;
  /** focus area or accolade */
  credentials?: string;
  description?: string;
  group: MemberGroup;
  /** headshot in /public; members without one get an initials avatar */
  image?: string;
  linkedin?: string;
};

export type Meeting = {
  title: string;
  date: string;
  description: string;
  pdf: string;
  slug: string;
};

export type AcademicYear = {
  /** url segment, e.g. "2025-2026" */
  slug: string;
  label: string;
  /** one-line summary shown on the archived roster */
  blurb: string;
  members: Member[];
  meetings: Meeting[];
};

const MEHDI: Member = {
  name: "Mehdi Saligane",
  role: "faculty advisor",
  title: "assistant professor in ece",
  credentials: "ieee sscs tc-ose chair",
  description: "leading expert in open-source chip design and vlsi education",
  group: "faculty",
  image: "/mehdi.png",
};

const XINTING: Member = {
  name: "Xinting Jiang",
  role: "founding member",
  title: "1st year phd student",
  credentials: "research focus: ai for chip design",
  description: "pioneering machine learning applications in vlsi layout automation",
  group: "founding",
  image: "/xinting.png",
};

const WILSON: Member = {
  name: "Wilson Vo",
  role: "founding member",
  title: "4th year undergraduate",
  credentials: "focus: open-source vlsi tools",
  description: "leading student initiatives in open chip design and community building",
  group: "founding",
  image: "/wilson.png",
};

// founders move on between years, so the current roster gets updated titles
// while the 2025-2026 archive keeps the originals above.
const XINTING_2026: Member = { ...XINTING, title: "2nd year phd student" };

const WILSON_2026: Member = { ...WILSON, title: "brown '26 alum" };

// titles come from the oct 18, 2026 general meeting slides; project leads from the nov 8 and nov 14 slides
const OFFICERS_2026_2027: Member[] = [
  {
    name: "Emily Zhang",
    role: "officer",
    title: "2nd year ee undergraduate",
    credentials: "pvt sensor lead",
    group: "officer",
    image: "/emily.png",
    linkedin: "https://www.linkedin.com/in/emzhly/",
  },
  // linkedin headline: "Engineering @ Brown University"
  {
    name: "Samuel Song",
    role: "officer",
    title: "2nd year ee undergraduate",
    credentials: "ternary npu integration co-lead",
    group: "officer",
    image: "/samuel.png",
    linkedin: "https://www.linkedin.com/in/samuelsong581/",
  },
  // linkedin headline: "Electrical Engineering at Brown University, Class of 2028
  // | Prev. @ BGE Inc. | UTRA Fellow | QuestBridge Scholar"
  {
    name: "Exiquio Salinas",
    role: "officer",
    title: "3rd year ee undergraduate",
    credentials: "sram lead",
    group: "officer",
    image: "/exiquio.png",
    linkedin: "https://www.linkedin.com/in/exiquio-salinas-3b6148279/",
  },
  // linkedin headline: "Brown '29 | Gates Scholar"
  {
    name: "Bruno Rodriguez-Mendez",
    role: "officer",
    title: "2nd year ce undergraduate",
    credentials: "ternary npu integration co-lead · chipathon 2026 team lead",
    group: "officer",
    image: "/bruno.png",
    linkedin: "https://www.linkedin.com/in/bruno-rodriguez-mendez-18723725b/",
  },
  {
    name: "Luc Bastien",
    role: "officer",
    title: "2nd year ee undergraduate",
    credentials: "pvt sensor lead",
    group: "officer",
  },
];

const MEETINGS_2026_2027: Meeting[] = [
  {
    title: "first general body meeting",
    date: "october 18, 2026",
    description: "meet the team, how a chip gets made, and this year's projects",
    pdf: "/meetings/BOS General Meeting October 18, 2026.pdf",
    slug: "bos-general-meeting-oct-18-2026",
  },
  {
    title: "general meeting",
    date: "october 25, 2026",
    description: "cadence partnership, the on-chip monitor, the accelerator spec, and code-a-chip",
    pdf: "/meetings/BOS General Meeting October 25, 2026.pdf",
    slug: "bos-general-meeting-oct-25-2026",
  },
  {
    title: "general meeting",
    date: "november 8, 2026",
    description: "pick a team: pvt sensors, sram, compute core, or software and model",
    pdf: "/meetings/BOS General Meeting November 8, 2026.pdf",
    slug: "bos-general-meeting-nov-8-2026",
  },
  {
    title: "general meeting",
    date: "november 15, 2026",
    description: "teams form up, website on github, and ucs registration",
    pdf: "/meetings/BOS General Meeting November 15, 2026.pdf",
    slug: "bos-general-meeting-nov-15-2026",
  },
];

const MEETINGS_2025_2026: Meeting[] = [
  {
    title: "bos info session",
    date: "december 13, 2025",
    description: "information session introducing bos and chip design opportunities",
    pdf: "/meetings/BOS Dec 13, 2025 Info Session.pdf",
    slug: "bos-info-session-dec-13-2025",
  },
  {
    title: "bos kickoff meeting",
    date: "february 7, 2026",
    description: "kickoff meeting for the semester's activities and projects",
    pdf: "/meetings/BOS February 7th, 2026 Kickoff Meeting.pdf",
    slug: "bos-kickoff-meeting-feb-7-2026",
  },
  {
    title: "bos meeting",
    date: "february 27, 2026",
    description: "regular bos meeting with project updates and discussions",
    pdf: "/meetings/BOS February 27th, 2026 Meeting.pdf",
    slug: "bos-meeting-feb-27-2026",
  },
  {
    title: "bos meeting",
    date: "march 6, 2026",
    description: "regular bos meeting with project updates and discussions",
    pdf: "/meetings/BOS February March 6th, 2026.pdf",
    slug: "bos-meeting-mar-6-2026",
  },
  {
    title: "brown open silicon meeting",
    date: "march 14, 2026",
    description: "brown open silicon meeting covering open-source chip design",
    pdf: "/meetings/Brown Open Silicon March 14, 2026.pdf",
    slug: "brown-open-silicon-mar-14-2026",
  },
];

/** newest year first */
export const academicYears: AcademicYear[] = [
  {
    slug: "2026-2027",
    label: "2026-2027",
    blurb: "student-run, faculty-mentored, building open silicon together",
    members: [MEHDI, XINTING_2026, WILSON_2026, ...OFFICERS_2026_2027],
    meetings: MEETINGS_2026_2027,
  },
  {
    slug: "2025-2026",
    label: "2025-2026",
    blurb: "the founding year, where brown open silicon got started",
    members: [MEHDI, XINTING, WILSON],
    meetings: MEETINGS_2025_2026,
  },
];

export const CURRENT_YEAR = "2026-2027";

/** the year the 2025-2026 look (/classic) shows. the navbar year switch flips between the two. */
export const CLASSIC_YEAR = "2025-2026";

export const currentYear: AcademicYear =
  academicYears.find((y) => y.slug === CURRENT_YEAR) ?? academicYears[0];

export function getYear(slug: string): AcademicYear | undefined {
  return academicYears.find((y) => y.slug === slug);
}

export function isCurrentYear(slug: string): boolean {
  return slug === CURRENT_YEAR;
}

/** every meeting across every year, used by the /meetings/[meeting] route. */
export const allMeetings: Meeting[] = academicYears.flatMap((y) => y.meetings);

export function getMeeting(slug: string): Meeting | undefined {
  return allMeetings.find((m) => m.slug === slug);
}

export function membersByGroup(year: AcademicYear, group: MemberGroup): Member[] {
  return year.members.filter((m) => m.group === group);
}
