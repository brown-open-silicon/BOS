import type { Metadata } from "next";
import TeamRoster from "@/components/TeamRoster";
import { currentYear } from "@/src/data/years";

export const metadata: Metadata = {
  title: `team ${currentYear.label} | brown open silicon`,
  description: `the ${currentYear.label} officers, founding members and faculty advisor of brown open silicon`,
};

export default function TeamPage() {
  return <TeamRoster year={currentYear} />;
}
