import type { Metadata } from "next";
import WorldExplorer from "@/components/sections/WorldExplorer";

export const metadata: Metadata = {
  title: "Worlds",
  description: "Explore five voxel biomes — Overworld, Cherry Grove, Desert, Nether and The End.",
};

export default function WorldsPage() {
  return <WorldExplorer standalone />;
}
