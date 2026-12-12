import type { Metadata } from "next";
import Bestiary from "@/components/creatures/Bestiary";
import CraftingExperience from "@/components/crafting/CraftingTable";
import ChapterHeader from "@/components/sections/ChapterHeader";

export const metadata: Metadata = {
  title: "Survive",
  description: "Mobs, health and hitboxes, drops, and the 3×3 crafting grid — the survival loop, in the browser.",
};

export default function SurvivePage() {
  return (
    <main className="pt-[var(--nav-h)]">
      <ChapterHeader
        index="04"
        eyebrow="Survive"
        title={
          <>
            Night comes.
            <br />
            <span className="text-lava">Be ready.</span>
          </>
        }
        copy="Health, hunger, hostile mobs, and a crafting grid that decides whether you make it. Every stat here is the real one — hitboxes, hearts, drops."
        accent="lava"
      />
      <Bestiary />
      <CraftingExperience />
    </main>
  );
}
