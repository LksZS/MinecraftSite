import type { Metadata } from "next";
import Hero from "@/components/sections/Hero";
import Chapters from "@/components/sections/Chapters";
import WorldExplorer from "@/components/sections/WorldExplorer";

export const metadata: Metadata = {
  title: "Minecraft — An Independent Interactive Experience",
};

export default function HomePage() {
  return (
    <main>
      <Hero />
      <Chapters />
      <WorldExplorer />
    </main>
  );
}
