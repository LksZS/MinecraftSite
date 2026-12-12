import type { Metadata } from "next";
import Hero from "@/components/sections/Hero";
import WorldExplorer from "@/components/sections/WorldExplorer";
import Discover from "@/components/sections/Discover";
import LabTeaser from "@/components/sections/LabTeaser";
import Bestiary from "@/components/creatures/Bestiary";
import CraftingExperience from "@/components/crafting/CraftingTable";
import Closing from "@/components/sections/Closing";

export const metadata: Metadata = {
  title: "BEYOND THE BLOCK — Explore. Create. Discover.",
};

export default function HomePage() {
  return (
    <main>
      <Hero />
      <WorldExplorer />
      <LabTeaser />
      <Bestiary />
      <CraftingExperience />
      <Discover />
      <Closing />
    </main>
  );
}
