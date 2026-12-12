import type { Metadata } from "next";
import WorldExplorer from "@/components/sections/WorldExplorer";
import ChapterHeader from "@/components/sections/ChapterHeader";

export const metadata: Metadata = {
  title: "Explore",
  description: "The Overworld, the Nether and the End as interactive 3D stages — plus the biomes in between.",
};

export default function ExplorePage() {
  return (
    <main className="pt-[var(--nav-h)]">
      <ChapterHeader
        index="02"
        eyebrow="Explore"
        title={
          <>
            Three dimensions.
            <br />
            <span className="text-grass">Infinite ground.</span>
          </>
        }
        copy="Every world is generated: terrain, caves, oceans, biomes. Step through the ones that define the game — the sunlit Overworld, the burning Nether, the void-lit End — and look around."
        accent="grass"
      />
      <WorldExplorer standalone />
    </main>
  );
}
