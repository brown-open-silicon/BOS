import type { Metadata } from "next";
import BlocExplorer from "@/components/BlocExplorer";

export const metadata: Metadata = {
  title: "bloc framework | brown open silicon",
  description: "build, learn, open, connect: the four principles behind brown open silicon",
};

export default function BlocPage() {
  return (
    <div className="pt-16">
      <BlocExplorer />
    </div>
  );
}
