"use client";

import Link from "next/link";
import { motion } from "motion/react";
import { LAB_BLOCKS } from "@/lib/data/blocks";
import SectionHeading from "@/components/ui/SectionHeading";
import Magnetic from "@/components/ui/Magnetic";

/**
 * BLOCK LAB teaser — asymmetric editorial composition that sells the tool
 * and routes to the full editor, with a floating voxel construction.
 */
export default function LabTeaser() {
  return (
    <section className="relative z-10 overflow-hidden bg-obsidian-deep">
      <div className="pointer-events-none absolute inset-0 bg-grid opacity-[0.35]" />
      <div className="relative px-[var(--gutter)] py-24 md:py-32">
        <div className="grid gap-16 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
          <div>
            <SectionHeading
              index="02"
              eyebrow="Block Lab"
              title={
                <>
                  Build it
                  <br />
                  <span className="text-diamond">block by block.</span>
                </>
              }
              accent="diamond"
              aside="A 3D editor that opens in the browser. Place, erase, orbit and export — or describe a structure and let the AI Build Assistant lay the foundation."
            />

            <div className="mt-10 flex flex-wrap items-center gap-3">
              <Magnetic>
                <Link href="/block-lab" className="btn-primary group" data-cursor="link" data-cursor-label="Open editor">
                  <span>Open the Block Lab</span>
                  <span className="btn-arrow">→</span>
                </Link>
              </Magnetic>
              <Link href="/block-lab#assistant" className="btn-ghost" data-cursor="link">
                Try the AI assistant
              </Link>
            </div>

            <div className="mt-12 grid max-w-[520px] grid-cols-3 gap-px border border-white/10 bg-white/10">
              {[
                { k: "7", l: "Lab materials" },
                { k: "9k", l: "Blocks per island" },
                { k: "1-click", l: "PNG export" },
              ].map((s) => (
                <div key={s.l} className="bg-obsidian-deep p-4">
                  <p className="font-display text-2xl text-grass">{s.k}</p>
                  <p className="mt-1 font-ui text-[8px] uppercase tracking-[0.18em] text-white/35">{s.l}</p>
                </div>
              ))}
            </div>
          </div>

          {/* floating voxel stack */}
          <div className="relative h-[420px] md:h-[520px]">
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(67,217,208,0.08),transparent_65%)]" />
            <FloatStack />
            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 text-center">
              <p className="font-display text-[9px] tracking-[0.26em] text-white/30">LIVE PREVIEW · DRAG IN THE LAB</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function FloatStack() {
  const blocks = [
    { x: 0, y: 0, z: 0, type: 0, d: 0 },
    { x: 1, y: 0, z: 0, type: 3, d: 0.05 },
    { x: 0, y: 0, z: 1, type: 1, d: 0.1 },
    { x: 1, y: 0, z: 1, type: 2, d: 0.15 },
    { x: 0, y: 1, z: 0, type: 4, d: 0.2 },
    { x: 1, y: 1, z: 1, type: 5, d: 0.25 },
    { x: 0, y: 2, z: 0, type: 6, d: 0.3 },
    { x: 0, y: 2, z: 1, type: 2, d: 0.35 },
    { x: -1, y: 0, z: 0, type: 3, d: 0.4 },
    { x: 0, y: -1, z: 0, type: 1, d: 0.45 },
  ];
  return (
    <div className="absolute inset-0 flex items-center justify-center">
      <div
        className="relative"
        style={{ perspective: "900px", transformStyle: "preserve-3d" }}
      >
        <motion.div
          className="relative"
          style={{ width: 1, height: 1, transformStyle: "preserve-3d" }}
          animate={{ rotateY: 360 }}
          transition={{ repeat: Infinity, duration: 34, ease: "linear" }}
        >
          {blocks.map((b, i) => {
            const def = LAB_BLOCKS[b.type % LAB_BLOCKS.length];
            return (
              <motion.div
                key={i}
                className="absolute border border-white/20"
                style={{
                  width: 56,
                  height: 56,
                  left: (b.x * 58) - 28,
                  top: (-b.y * 58) - 28,
                  marginLeft: b.z * 26,
                  marginTop: b.z * 14,
                  background: `linear-gradient(155deg, ${def.top} 0 50%, ${def.side} 50% 100%)`,
                  boxShadow: `0 12px 30px ${def.top}25, inset 0 1px 0 rgba(255,255,255,0.25)`,
                }}
                animate={{ y: [0, -6, 0] }}
                transition={{ repeat: Infinity, duration: 4 + (i % 4), delay: b.d * 2, ease: "easeInOut" }}
              />
            );
          })}
        </motion.div>
      </div>
    </div>
  );
}
