import type { Metadata } from "next";
import BlockLab from "@/components/lab/BlockLab";

export const metadata: Metadata = {
  title: "Block Lab",
  description:
    "Build voxel structures in a real 3D editor. Place blocks, undo history, export a PNG — or generate a plan with the AI Build Assistant.",
};

export default function BlockLabPage() {
  return (
    <main className="pt-[var(--nav-h)]">
      <div className="flex flex-wrap items-end justify-between gap-6 border-b border-white/[0.08] px-[var(--gutter)] pb-6 pt-10">
        <div>
          <div className="flex items-center gap-4">
            <span className="h-px w-8 bg-grass" />
            <span className="eyebrow">Block Lab</span>
          </div>
          <h1 className="display mt-4 text-[clamp(40px,6vw,84px)] leading-[0.9]">
            Constructive <span className="text-grass">playground.</span>
          </h1>
        </div>
        <p className="max-w-[380px] font-body text-[13px] leading-relaxed text-white/50">
          A persistent voxel editor. Your build autosaves locally — leave, return, keep stacking.
          Every action is undoable.
        </p>
      </div>
      <BlockLab />
    </main>
  );
}
