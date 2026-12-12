import type { Metadata } from "next";
import Bestiary from "@/components/creatures/Bestiary";

export const metadata: Metadata = {
  title: "Creatures",
  description: "An interactive bestiary of seven voxel creatures — original 3D models, idle behaviours and field notes.",
};

export default function CreaturesPage() {
  return (
    <main className="pt-[var(--nav-h)]">
      <Bestiary />
    </main>
  );
}
