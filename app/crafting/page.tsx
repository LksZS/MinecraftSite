import type { Metadata } from "next";
import CraftingExperience from "@/components/crafting/CraftingTable";

export const metadata: Metadata = {
  title: "Crafting",
  description: "A functional 3×3 voxel crafting table — drag materials, complete patterns, watch the workbench react.",
};

export default function CraftingPage() {
  return (
    <main className="pt-[var(--nav-h)]">
      <CraftingExperience />
    </main>
  );
}
