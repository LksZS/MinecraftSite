import type { Metadata } from "next";
import BlockLab from "@/components/lab/BlockLab";
import ChapterHeader from "@/components/sections/ChapterHeader";

export const metadata: Metadata = {
  title: "Create",
  description: "Build with real blocks in a persistent 3D editor, and let the experimental build assistant sketch your idea.",
};

export default function CreatePage() {
  return (
    <main className="pt-[var(--nav-h)]">
      <ChapterHeader
        index="03"
        eyebrow="Create"
        title={
          <>
            Break a block.
            <br />
            <span className="text-diamond">Place a world.</span>
          </>
        }
        copy="The whole game is one gesture repeated: remove, place, repeat. This is that gesture in the browser, with the real materials, plus a build assistant that turns a sentence into a plan."
        accent="diamond"
      />
      <BlockLab />
    </main>
  );
}
